package com.fobank.backend.domain.agreement.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * 회원가입 시 클라이언트가 보내는 약관 동의 내역 DTO
 */
@Getter
@Setter
public class AgreementRequestDTO {

    private Long agrmId;        // 약관 ID
    private boolean isAgreed;   // 동의 여부
    private LocalDateTime agreedAt; // 동의 시각

}
