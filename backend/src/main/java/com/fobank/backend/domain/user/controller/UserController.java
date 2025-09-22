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
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "User", description = "유저 관련 API")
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
                    "회원 정보 저장이 완료되면 AccessToken과 RefreshToken을 발급하며, " +
                    "RefreshToken은 Redis에 만료 시간(TTL)과 함께 저장됩니다. " +
                    "응답으로는 토큰 정보와 더불어 마스킹 처리된 사용자 정보가 반환됩니다."
    )
    @PostMapping("/signup")
    public ApiResponseDTO<?> signup(@RequestBody SignupRequestDTO request) {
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
                UserMaskedDTO.from(user)
        );

        return ApiResponseDTO.success(SuccessCode.USER_SIGNUP_SUCCESS, response);
    }

    @Operation(
            summary = "PIN 코드 로그인",
            description = "PIN 코드를 검증하여 로그인합니다. " +
                    "JWT가 없으면 신규 토큰 발급, 만료된 경우 재발급, " +
                    "유효한 경우 단순 성공 응답을 반환합니다."
    )
    @PostMapping("/login")
    public ApiResponseDTO<?> loginPin(
            @Parameter(
                    in = ParameterIn.HEADER,
                    description = "Authorization 헤더 (Bearer {accessToken}). 없으면 신규 로그인 처리",
                    required = false
            )
            @RequestHeader(value = "Authorization", required = false) String authorization,

            @Parameter(description = "PIN 코드 요청 DTO", required = true)
            @Valid @RequestBody PinAuthRequestDTO request) {

        User user = userService.loginPin(request.getPinCode(), authorization, request.getTempKey());

        if (authorization == null) {
            return issueNewTokens(user);
        }

        String tokenOnly = jwtUtil.resolveToken(authorization);
        if (tokenOnly == null || !jwtUtil.isValid(tokenOnly)) {
            return issueNewTokens(user);
        }

        return ApiResponseDTO.success(SuccessCode.PIN_AUTH_SUCCESS, PinAuthResponseDTO.simpleSuccess());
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
                UserMaskedDTO.from(user)
        );

        return ApiResponseDTO.success(SuccessCode.PIN_AUTH_SUCCESS, response);
    }

    @Operation(
            summary = "로그아웃",
            description = "AccessToken을 블랙리스트에 등록하고, Redis에 저장된 RefreshToken을 삭제하여 세션을 종료합니다."
    )
    @PostMapping("/logout")
    public ApiResponseDTO<?> logout(
            @Parameter(
                    in = ParameterIn.HEADER,
                    description = "Authorization 헤더 (Bearer {accessToken})",
                    required = true
            )
            @RequestHeader("Authorization") String authorization) {

        String accessToken = jwtUtil.resolveToken(authorization);
        if (accessToken == null || !jwtUtil.isValid(accessToken)) {
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        Long userId = jwtUtil.getUserIdFromToken(accessToken);

        boolean hasRefresh = redisService.hasRefreshToken(userId);
        if (!hasRefresh) {
            return ApiResponseDTO.success(SuccessCode.USER_ALREADY_LOGGED_OUT, null);
        }

        // AccessToken 블랙리스트 등록
        String jti = jwtUtil.getJti(accessToken);
        long remaining = jwtUtil.getRemainingExpirationTime(accessToken);
        redisService.blacklistToken(jti, remaining);
        log.info("[LOGOUT] blacklist 등록: key=blacklist:{}, TTL={}ms", jti, remaining);

        // RefreshToken 삭제
        redisService.deleteRefreshToken(userId);

        return ApiResponseDTO.success(SuccessCode.USER_LOGOUT_SUCCESS, null);
    }

    @Operation(
            summary = "이메일 중복 검사",
            description = "이메일이 이미 가입되어 있는지 검사합니다. 사용 가능 여부를 반환합니다."
    )
    @GetMapping("/email")
    public ApiResponseDTO<?> checkEmail(
            @Parameter(description = "중복 여부를 확인할 이메일", example = "test@example.com", required = true)
            @RequestParam String email) {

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
}
