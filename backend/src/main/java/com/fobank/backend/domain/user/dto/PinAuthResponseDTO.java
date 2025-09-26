package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * PIN 인증 응답 DTO
 * - JWT 없음 → 토큰 발급 정보 + 마스킹된 사용자 정보 포함
 * - JWT 있음 → 단순 성공 응답
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PinAuthResponseDTO {

    @Schema(description = "액세스 토큰", example = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...")
    private String accessToken;

    @Schema(description = "리프레시 토큰", example = "eyJhbGciOiJIUzUxMiJ9...")
    private String refreshToken;

    @Schema(description = "액세스 토큰 만료 시간(초)", example = "3600")
    private Integer expiredIn;

    @Schema(description = "사용자 정보 DTO")
    private UserInfoResponseDTO user;

    /**
     * 토큰 발급 케이스
     */
    public static PinAuthResponseDTO issueToken(String access, String refresh, int expiredIn, UserInfoResponseDTO user) {
        return PinAuthResponseDTO.builder()
                .accessToken(access)
                .refreshToken(refresh)
                .expiredIn(expiredIn)
                .user(user)
                .build();
    }

    /**
     * 단순 성공 케이스 (JWT 있음 → 토큰 발급 X)
     */
    public static PinAuthResponseDTO simpleSuccess(UserInfoResponseDTO user) {
        return PinAuthResponseDTO.builder()
                .user(user)
                .build();
    }
}
