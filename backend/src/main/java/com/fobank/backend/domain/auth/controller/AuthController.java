package com.fobank.backend.domain.auth.controller;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.redis.RedisService;
import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.auth.dto.TokenResponseDTO;
import com.fobank.backend.domain.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Auth", description = "인증/인가 관련 API")
@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final JwtUtil jwtUtil;
    private final RedisService redisService;
    private final AuthService authService;

    @Operation(
            summary = "AccessToken 재발급",
            description = "RefreshToken을 기반으로 새로운 AccessToken을 발급합니다. " +
                    "클라이언트는 `Authorization: Bearer <refreshToken>` 헤더로 요청해야 하며, " +
                    "유효한 RefreshToken인지 검증 후 새로운 AccessToken과 RefreshToken을 반환합니다."
    )
    @PostMapping("/refresh")
    public ApiResponseDTO<?> refresh(
            @Parameter(
                    in = ParameterIn.HEADER,
                    description = "Authorization 헤더 (Bearer {refreshToken})",
                    required = true,
                    example = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            )
            @RequestHeader("Authorization") String authorization) {

        // 1. Authorization 헤더에서 "Bearer ..." 접두사 제거 후 토큰 문자열만 추출
        String refreshToken = jwtUtil.resolveToken(authorization);

        // 2. 토큰 유효성 검사
        if (refreshToken == null || !jwtUtil.isValid(refreshToken)) {
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // 3. RefreshToken의 subject(sub)에 저장된 userId 꺼내오기
        Long userId = jwtUtil.getUserIdFromToken(refreshToken);

        // 4. 새로운 AccessToken/RefreshToken 발급
        TokenResponseDTO response = authService.reissue(refreshToken, userId);

        // 5. 응답 반환
        return ApiResponseDTO.success(SuccessCode.TOKEN_REFRESH_SUCCESS, response);
    }
}