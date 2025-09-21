package com.fobank.backend.domain.auth.controller;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.redis.RedisService;
import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.auth.dto.TokenResponseDTO;
import com.fobank.backend.domain.auth.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final JwtUtil jwtUtil;
    private final RedisService redisService;
    private final AuthService authService;

    /**
     * Refresh Token 기반 AccessToken 재발급 API
     * 클라이언트가 "Authorization: Bearer <refreshToken>" 헤더로 요청 시 실행
     */
    @PostMapping("/refresh")
    public ApiResponseDTO<?> refresh(@RequestHeader("Authorization") String authorization) {

        // 1. Authorization 헤더에서 "Bearer ..." 접두사 제거 후 토큰 문자열만 추출
        String refreshToken = jwtUtil.resolveToken(authorization);

        // 2. 토큰 유효성 검사 (null 이거나 잘못된 형식이면 예외 발생)
        boolean valid = jwtUtil.isValid(refreshToken);

        if (refreshToken == null || !valid) {
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // 3. RefreshToken의 subject(sub)에 저장된 userId 꺼내오기
        Long userId = jwtUtil.getUserIdFromToken(refreshToken);

        // 4. AuthService의 reissue() 호출
        TokenResponseDTO response = authService.reissue(refreshToken, userId);

        // 5. 응답 DTO를 감싼 표준 응답 객체 반환
        return ApiResponseDTO.success(SuccessCode.TOKEN_REFRESH_SUCCESS, response);
    }


}
