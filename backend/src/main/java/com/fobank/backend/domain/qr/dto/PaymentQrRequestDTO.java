package com.fobank.backend.domain.qr.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 * 결제용 QR 코드 생성 요청 DTO
 */
@Getter
@Setter
@Builder
public class PaymentQrRequestDTO {

    /** 가맹점 고유번호 */
    @NotBlank(message = "가맹점 고유번호는 필수입니다")
    private String mchtUniqueNo;

    /** 가맹점명 */
    @NotBlank(message = "가맹점명은 필수입니다")
    private String mchtNm;

    /** 거래 금액 (문자열) */
    @NotBlank(message = "거래 금액은 필수입니다")
    @Pattern(regexp = "^[1-9]\\d*$", message = "거래 금액은 양의 정수여야 합니다")
    private String cardTxntBalance;
}