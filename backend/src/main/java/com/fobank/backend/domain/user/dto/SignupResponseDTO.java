package com.fobank.backend.domain.user.dto;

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

    /** 액세스 토큰 */
    private String accessToken;

    /** 리프레시 토큰 */
    private String refreshToken;

    /** 액세스 토큰 만료 시간 (초) */
    private Integer expiredIn;

    /** 사용자 정보 (마스킹된 DTO로 매핑) */
    private UserMaskedDTO user;

    /**
     * 토큰 발급 케이스
     */
    public static SignupResponseDTO issueToken(String access, String refresh, int expiredIn, UserMaskedDTO user) {
        return SignupResponseDTO.builder()
                .accessToken(access)
                .refreshToken(refresh)
                .expiredIn(expiredIn)
                .user(user)
                .build();
    }

}
