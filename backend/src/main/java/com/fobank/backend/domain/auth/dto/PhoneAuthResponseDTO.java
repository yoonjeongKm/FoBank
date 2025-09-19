package com.fobank.backend.domain.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 인증 성공 후 클라이언트에 응답으로 내려주는 DTO
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PhoneAuthResponseDTO {

    private String tempKey; // Redis에 저장된 UUID 기반 임시 키
    private boolean isCorrect; // 인증 여부

}
