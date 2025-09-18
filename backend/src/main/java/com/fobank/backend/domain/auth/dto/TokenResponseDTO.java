package com.fobank.backend.domain.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

//jwt 토큰 응답
@Data
@AllArgsConstructor
public class TokenResponseDTO {
    private String accessToken;
    private String refreshToken;
    private Long expiredIn; // accessToken 남은 만료 시간(ms)
}
