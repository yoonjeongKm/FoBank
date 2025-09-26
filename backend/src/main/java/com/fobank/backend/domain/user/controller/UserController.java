package com.fobank.backend.domain.user.controller;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.redis.RedisService;
import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.user.dto.*;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "사용자 계정", description = "일반 사용자 관련 API")
@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final RedisService redisService;

    @Operation(
            summary = "회원가입",
            description = "신규 사용자를 등록합니다. " +
                    "가입 과정에서 휴대폰 본인인증을 확인하고, PIN 코드를 해시화하여 저장합니다. " +
                    "회원 정보 저장 완료 후 AccessToken과 RefreshToken을 발급하며, " +
                    "RefreshToken은 Redis에 TTL과 함께 저장됩니다. " +
                    "응답에는 토큰 정보와 마스킹 처리된 사용자 정보가 포함됩니다."
    )
    @PostMapping("/signup")
    public ApiResponseDTO<?> signup(@Valid @RequestBody SignupRequestDTO request) {
        User user = userService.signup(request);

        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        long refreshTtl = jwtUtil.getRefreshTokenExpiration();
        redisService.saveRefreshToken(user.getUserId(), refreshToken, refreshTtl);

        long expiredIn = jwtUtil.getAccessTokenExpiration() / 1000;

        SignupResponseDTO response = SignupResponseDTO.issueToken(
                accessToken,
                refreshToken,
                (int) expiredIn,
                UserInfoResponseDTO.from(user)
        );

        return ApiResponseDTO.success(SuccessCode.USER_SIGNUP_SUCCESS, response);
    }

    @Operation(
            summary = "PIN 코드 로그인",
            description = "PIN 코드를 검증하여 로그인합니다. " +
                    "- JWT 없음 → 신규 토큰 발급\n" +
                    "- JWT 만료 → 토큰 재발급\n" +
                    "- JWT 유효 → 단순 성공 응답 반환",
            security = @SecurityRequirement(name = "bearerAuth") // 상단 Authorize 버튼만 사용
    )
    @PostMapping("/login")
    public ApiResponseDTO<?> loginPin(
            HttpServletRequest request, // 헤더 직접 읽기
            @Valid @RequestBody PinAuthRequestDTO loginRequest
    ) {
        // 1. Authorization 헤더에서 토큰 추출
        String authHeader = request.getHeader("Authorization");
        String tokenOnly = jwtUtil.resolveToken(authHeader);

        // 2. PIN 검증 → 유저 조회
        User user = userService.loginPin(loginRequest.getPinCode(), authHeader, loginRequest.getTempKey());

        // 3. 토큰이 없거나 유효하지 않으면 새 토큰 발급
        if (tokenOnly == null || !jwtUtil.isValid(tokenOnly)) {
            return issueNewTokens(user);
        }

        // 4. 블랙리스트 확인
        String jti = jwtUtil.getJti(tokenOnly);
        if (redisService.isBlacklisted(jti)) {
            log.warn("블랙리스트 토큰으로 로그인 시도: jti={}", jti);
            return issueNewTokens(user);
        }

        // 5. 토큰이 유효하고 블랙리스트도 아니면 단순 성공
        UserInfoResponseDTO infoUser = UserInfoResponseDTO.from(user);
        return ApiResponseDTO.success(SuccessCode.PIN_AUTH_SUCCESS, PinAuthResponseDTO.simpleSuccess(infoUser));
    }

    /**
     * 신규 AccessToken + RefreshToken 발급 및 Redis 저장 (내부 메서드)
     */
    private ApiResponseDTO<?> issueNewTokens(User user) {
        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        long refreshTtl = jwtUtil.getRefreshTokenExpiration();
        redisService.saveRefreshToken(user.getUserId(), refreshToken, refreshTtl);

        PinAuthResponseDTO response = PinAuthResponseDTO.issueToken(
                accessToken,
                refreshToken,
                jwtUtil.getAccessTokenExpiration().intValue() / 1000,
                UserInfoResponseDTO.from(user)
        );

        return ApiResponseDTO.success(SuccessCode.PIN_AUTH_SUCCESS, response);
    }

    @Operation(
            summary = "로그아웃",
            description = "AccessToken을 블랙리스트에 등록하고, Redis에 저장된 RefreshToken을 삭제하여 세션을 종료합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PostMapping("/logout")
    public ApiResponseDTO<?> logout(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user,
            HttpServletRequest request
    ) {
        // 1. UserDetails에서 userId 추출
        Long userId = Long.valueOf(user.getUsername());

        // 2. Authorization 헤더에서 AccessToken 추출
        String authHeader = request.getHeader("Authorization");
        String accessToken = jwtUtil.resolveToken(authHeader);

        if (accessToken == null || !jwtUtil.isValid(accessToken)) {
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // 3. RefreshToken 존재 여부 확인
        boolean hasRefresh = redisService.hasRefreshToken(userId);
        if (!hasRefresh) {
            return ApiResponseDTO.success(SuccessCode.USER_ALREADY_LOGGED_OUT, null);
        }

        // 4. 강제 로그아웃 처리 (공용 메서드 호출)
        userService.forceLogout(userId, accessToken);

        // 5. 성공 응답 반환
        return ApiResponseDTO.success(SuccessCode.USER_LOGOUT_SUCCESS, null);
    }

    @Operation(
            summary = "이메일 중복 검사",
            description = "이메일이 이미 가입되어 있는지 검사합니다. 사용 가능 여부를 반환합니다."
    )
    @GetMapping("/email")
    public ApiResponseDTO<?> checkEmail(
            @Parameter(description = "중복 여부를 확인할 이메일", example = "test@example.com", required = true)
            @RequestParam @Email String email) {

        if (email == null || email.isBlank()) {
            throw new CustomException(ErrorCode.BAD_REQUEST);
        }

        boolean available = userService.isEmailAvailable(email);

        if (available) {
            return ApiResponseDTO.success(
                    SuccessCode.EMAIL_AVAILABLE,
                    Map.of("email", email, "available", true)
            );
        } else {
            throw new CustomException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }
    }

    @Operation(
            summary = "회원정보 수정",
            description = "회원의 휴대폰 번호, 이름, 이메일, 서비스 언어, 대표 계좌, 대표 카드를 수정합니다. " +
                    "요청 JSON에 포함된 항목만 업데이트됩니다."
    )
    @PatchMapping("/profile")
    public ApiResponseDTO<UpdateUserResponseDTO> updateUserInfo(
            @Parameter(hidden = true, description = "인증된 사용자 정보")
            @AuthenticationPrincipal UserDetails user,
            @RequestBody @Valid UpdateUserRequestDTO request
    ) {
        if (user == null) { // 사용자가 없으면 인증되지 않은 사용자 에러 응답
            throw new CustomException(ErrorCode.USER_NOT_AUTHENTICATED);
        }

        UpdateUserResponseDTO response = userService.updateUserInfo(Long.valueOf(user.getUsername()), request);

        return ApiResponseDTO.success(SuccessCode.USER_UPDATE_SUCCESS, response);
    }

    @Operation(
            summary = "PIN 재설정",
            description = "새로운 PIN으로 계정 PIN을 재설정합니다. " +
                    "비밀번호를 5번 이상 틀려서 계정이 잠긴 경우(토큰 없음), " +
                    "또는 로그인 상태에서 PIN 변경 시(토큰 있음) 사용합니다."
    )
    @PostMapping("/pin/reset")
    public ApiResponseDTO<ResetPinResponseDTO> resetPin(
            @RequestBody ResetPinRequestDTO request,
            HttpServletRequest httpRequest
    ) {
        // Authorization 헤더 추출
        String authHeader = httpRequest.getHeader("Authorization");
        return userService.resetPin(request, authHeader);
    }

    @Operation(
            summary = "회원탈퇴",
            description = "PIN 검증 후 회원을 탈퇴 처리합니다. Soft Delete 방식으로 isActive=false, deletedAt 기록, " +
                    "email/phoneNo는 더미값으로 치환되며, 기존 토큰은 무효화됩니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PostMapping("/delete")
    public ApiResponseDTO<DeleteUserResponseDTO> deleteUser(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody @Valid DeleteUserRequestDTO request,
            HttpServletRequest httpRequest
    ) {
        Long userId = Long.valueOf(userDetails.getUsername()); // 유저 아이디
        String authorization = httpRequest.getHeader("Authorization");

        return userService.deleteUser(userId, request, authorization);
    }

    @Operation(
            summary = "내 정보 조회",
            description = "AccessToken으로 인증된 사용자의 기본 회원 정보를 조회합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @GetMapping("/me")
    public ApiResponseDTO<UserInfoResponseDTO> getMyInfo(HttpServletRequest request) {
        // 1. Authorization 헤더에서 토큰 추출
        String authHeader = request.getHeader("Authorization");
        String accessToken = jwtUtil.resolveToken(authHeader);

        if (accessToken == null || !jwtUtil.isValid(accessToken)) {
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // 2. 블랙리스트 확인
        String jti = jwtUtil.getJti(accessToken);
        if (redisService.isBlacklisted(jti)) {
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // 3. 토큰에서 userId 추출 (메서드명 변경됨)
        Long userId = jwtUtil.getUserIdFromToken(accessToken);

        // 4. DB에서 유저 조회
        User user = userService.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 5. DTO 변환 후 반환
        return ApiResponseDTO.success(
                SuccessCode.USER_INFO_FETCH_SUCCESS,
                UserInfoResponseDTO.from(user)
        );
    }


}
