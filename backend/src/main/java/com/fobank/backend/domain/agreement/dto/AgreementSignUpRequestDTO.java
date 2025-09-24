package com.fobank.backend.domain.agreement.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * 회원가입 시 클라이언트가 보내는 약관 동의 내역 DTO
 */
@Getter
@Setter
public class AgreementSignUpRequestDTO {

    @Schema(description = "약관 ID", example = "1")
    private Long agrmId;        // 약관 ID

    @Schema(description = "동의 여부 (true=동의, false=미동의)", example = "true")
    @JsonProperty("isAgreed")
    private boolean isAgreed;   // 동의 여부

    @Schema(description = "동의 시각 (ISO 8601 형식)", example = "2025-09-22T10:15:30")
    private LocalDateTime agreedAt; // 동의 시각

}
