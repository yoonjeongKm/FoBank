package com.fobank.backend.domain.user.controller;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.redis.RedisService;
import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.auth.dto.TokenResponseDTO;
import com.fobank.backend.domain.user.dto.*;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final RedisService redisService;

    // 회원가입
    @PostMapping("/signup")
    public ApiResponseDTO<?> signup(@RequestBody SignupRequestDTO request) {
        // 1. 회원가입 처리
        User user = userService.signup(request);

        // 2. Access / Refresh Token 발급
        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        // 3. RefreshToken을 Redis에 저장 (만료 시간: ms 단위)
        long refreshTtl = jwtUtil.getRefreshTokenExpiration();
        redisService.saveRefreshToken(user.getUserId(), refreshToken, refreshTtl);

        // 4. 만료 시간 (ms → 초)
        long expiredIn = jwtUtil.getAccessTokenExpiration() / 1000;

        // 5. 토큰 + 유저 정보 DTO 반환
        SignupResponseDTO response = SignupResponseDTO.issueToken(
                accessToken,
                refreshToken,
                (int) expiredIn,
                UserMaskedDTO.from(user)
        );

        return ApiResponseDTO.success(SuccessCode.USER_SIGNUP_SUCCESS, response);
    }

    /**
     * PIN 코드 검증 및 토큰 발급
     */
    @PostMapping("/login")
    public ApiResponseDTO<?> loginPin(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody PinAuthRequestDTO request) {

        // 1. PIN 검증
        User user = userService.loginPin(request.getPinCode(), authorization, request.getTempKey());

        // 2. JWT 여부 확인
        if (authorization == null) {
            // JWT 없음 → 최초 로그인
            return issueNewTokens(user);
        }

        String tokenOnly = jwtUtil.resolveToken(authorization);
        if (tokenOnly == null || !jwtUtil.isValid(tokenOnly)) {
            // 토큰이 없거나 유효하지 않음 → Refresh 만료 → 새 토큰 발급
            return issueNewTokens(user);
        }

        // JWT 유효 → 단순 검증 성공
        return ApiResponseDTO.success(SuccessCode.PIN_AUTH_SUCCESS, PinAuthResponseDTO.simpleSuccess());
    }

    /**
     * 신규 AccessToken + RefreshToken 발급 및 Redis 저장
     */
    private ApiResponseDTO<?> issueNewTokens(User user) {
        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        long refreshTtl = jwtUtil.getRefreshTokenExpiration();
        redisService.saveRefreshToken(user.getUserId(), refreshToken, refreshTtl);

        PinAuthResponseDTO response = PinAuthResponseDTO.issueToken(
                accessToken,
                refreshToken,
                jwtUtil.getAccessTokenExpiration().intValue() / 1000, // 초 단위 변환
                UserMaskedDTO.from(user)
        );

        return ApiResponseDTO.success(SuccessCode.PIN_AUTH_SUCCESS, response);
    }

    /**
     * 로그아웃 API
     * - 클라이언트에서 Authorization 헤더로 AccessToken을 전달
     * - 서버에서는 해당 AccessToken을 블랙리스트에 등록하고,
     *   Redis에 저장된 RefreshToken을 삭제하여 세션을 완전히 종료한다.
     */
    @PostMapping("/logout")
    public ApiResponseDTO<?> logout(@RequestHeader("Authorization") String authorization) {
        // 1. Authorization 헤더에서 AccessToken 추출
        String accessToken = jwtUtil.resolveToken(authorization);
        if (accessToken == null) {
            // 헤더가 없거나 형식이 잘못됨
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // 2. AccessToken 유효성 검증
        if (!jwtUtil.isValid(accessToken)) {
            // 만료되었거나 서명 위조된 토큰
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // 3. 토큰에서 userId 추출
        Long userId = jwtUtil.getUserIdFromToken(accessToken);

        // 4. Redis에 RefreshToken이 존재하는지 확인
        boolean hasRefresh = redisService.hasRefreshToken(userId);
        if (!hasRefresh) {
            // 이미 로그아웃했거나 RefreshToken 없음
            return ApiResponseDTO.success(SuccessCode.USER_ALREADY_LOGGED_OUT, null);
        }

        // 5. 로그아웃 실행
        userService.logout(accessToken, userId);

        // 6. 성공 응답 반환
        return ApiResponseDTO.success(SuccessCode.USER_LOGOUT_SUCCESS, null);
    }
}