package com.fobank.backend.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

/**
 * JWT 토큰 응답 DTO
 * - AccessToken, RefreshToken, 만료 시간 정보를 반환
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TokenResponseDTO {

    @Schema(description = "발급된 Access Token", example = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...")
    private String accessToken;

    @Schema(description = "발급된 Refresh Token", example = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NT...")
    private String refreshToken;

    @Schema(description = "Access Token 만료 시간(초 단위)", example = "3600")
    private Long expiredIn; // ms 대신 초 단위 반환이 일반적임
}
