package com.fobank.backend.domain.account.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * 계좌 출금 요청 DTO
 */
@Getter
@Setter
public class WithdrawalRequestDTO {

    /** 계좌번호 */
    @NotBlank(message = "계좌번호는 필수입니다.")
    @Size(max = 60, message = "계좌번호는 60자를 초과할 수 없습니다.")
    private String acctNo;

    /** 출금 금액 */
    @NotNull(message = "출금 금액은 필수입니다.")
    @Positive(message = "출금 금액은 0보다 커야 합니다.")
    private Long txntBalance;

    /** 출금 거래 요약 */
    @Size(max = 255, message = "거래 요약은 255자를 초과할 수 없습니다.")
    private String txntSummary;
}