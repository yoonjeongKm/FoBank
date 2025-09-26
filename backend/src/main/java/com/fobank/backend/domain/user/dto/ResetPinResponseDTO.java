package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * PIN 재설정 응답 DTO
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResetPinResponseDTO {

    @Schema(description = "액세스 토큰")
    private String accessToken;

    @Schema(description = "리프레시 토큰")
    private String refreshToken;

    @Schema(description = "액세스 토큰 만료 시간 (초)", example = "900")
    private Integer expiredIn;

    @Schema(description = "사용자 정보 (마스킹된 DTO)", implementation = UserInfoResponseDTO.class)
    private UserInfoResponseDTO user;

    public static ResetPinResponseDTO of(
            String access, String refresh, int expiredIn, UserInfoResponseDTO user) {
        return ResetPinResponseDTO.builder()
                .accessToken(access)
                .refreshToken(refresh)
                .expiredIn(expiredIn)
                .user(user)
                .build();
    }

}
