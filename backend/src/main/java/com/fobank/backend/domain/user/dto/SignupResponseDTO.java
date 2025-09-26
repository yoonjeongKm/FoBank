package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 회원가입 인증 응답 DTO
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SignupResponseDTO {

    @Schema(description = "액세스 토큰", example = "eyJhbGciOiJIUzI1NiJ9...")
    private String accessToken;

    @Schema(description = "리프레시 토큰", example = "eyJhbGciOiJIUzI1NiJ9...")
    private String refreshToken;

    @Schema(description = "액세스 토큰 만료 시간 (초)", example = "3600")
    private Integer expiredIn;

    @Schema(description = "사용자 정보 (마스킹된 DTO)", implementation = UserInfoResponseDTO.class)
    private UserInfoResponseDTO user;

    /**
     * 토큰 발급 케이스
     */
    public static SignupResponseDTO issueToken(String access, String refresh, int expiredIn, UserInfoResponseDTO user) {
        return SignupResponseDTO.builder()
                .accessToken(access)
                .refreshToken(refresh)
                .expiredIn(expiredIn)
                .user(user)
                .build();
    }

}
