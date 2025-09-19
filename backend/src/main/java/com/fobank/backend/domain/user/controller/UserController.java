package com.fobank.backend.domain.user.controller;

import com.fobank.backend.common.redis.RedisService;
import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.auth.dto.TokenResponseDTO;
import com.fobank.backend.domain.user.dto.PinAuthRequestDTO;
import com.fobank.backend.domain.user.dto.PinAuthResponseDTO;
import com.fobank.backend.domain.user.dto.SignupRequestDTO;
import com.fobank.backend.domain.user.dto.UserMaskedDTO;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final RedisService redisService;

    //회원가입
    @PostMapping("/signup")
    public ApiResponseDTO<?> signup(@RequestBody SignupRequestDTO request) {
        // 1. 회원가입 처리
        User user = userService.signup(request);

        // 2. Access / Refresh Token 발급
        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        // 3. RefreshToken을 Redis에 저장 (만료 시간: ms 단위)
        redisService.saveRefreshToken(
                user.getUserId(),
                refreshToken,
                jwtUtil.getRefreshTokenExpiration()
        );

        // 4. 만료 시간 (ms → 초)
        long expiredIn = jwtUtil.getAccessTokenExpiration() / 1000;

        // 5. DTO 반환
        TokenResponseDTO response = new TokenResponseDTO(accessToken, refreshToken, expiredIn);

        return ApiResponseDTO.success(SuccessCode.USER_SIGNUP_SUCCESS, response);
    }

    /**
     * PIN 코드 검증 및 토큰 발급
     * 처리 시나리오:
     * JWT 없음 → 휴대폰 인증 후 발급된 tempKey를 이용해 사용자 식별 → 최초 로그인 또는 Refresh Token 만료 시 새 토큰 발급
     * JWT 있음 → 기존 토큰에서 사용자 식별 후 PIN 코드만 검증 → 중요 기능 접근 시 단순 성공 응답 반환
     * </ul>
     */
    @PostMapping("/login")
    public ApiResponseDTO<?> loginPin(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody PinAuthRequestDTO request) {

        // 1. PIN 검증 (tempKey,  JWT )
        User user = userService.loginPin(request.getPinCode(), authorization, request.getTempKey());

        // 2. JWT 여부 확인 (null-safe)
        if (authorization == null) {
            // JWT 없음 → 최초 로그인
            return issueNewTokens(user);
        }

        String tokenOnly = jwtUtil.resolveToken(authorization);
        if (tokenOnly == null || !jwtUtil.isValid(tokenOnly)) {
            // 토큰이 없거나 유효하지 않음 → Refresh 만료 → 새 토큰 발급
            return issueNewTokens(user);
        }

        // (2) JWT 유효 → 단순 검증 성공
        return ApiResponseDTO.success(SuccessCode.PIN_AUTH_SUCCESS, PinAuthResponseDTO.simpleSuccess());
    }

    /**
     * 신규 AccessToken + RefreshToken 발급 및 Redis 저장
     */
    private ApiResponseDTO<?> issueNewTokens(User user) {
        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        // Redis에 RefreshToken 저장
        redisService.saveRefreshToken(
                user.getUserId(),
                refreshToken,
                jwtUtil.getRefreshTokenExpiration()
        );

        PinAuthResponseDTO response = PinAuthResponseDTO.issueToken(
                accessToken,
                refreshToken,
                jwtUtil.getAccessTokenExpiration().intValue() / 1000, // 초 단위 변환
                UserMaskedDTO.from(user)
        );

        return ApiResponseDTO.success(SuccessCode.PIN_AUTH_SUCCESS, response);
    }
}