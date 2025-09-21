package com.fobank.backend.domain.transfer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * 송금 요청 DTO
 */
@Getter
@Setter
public class TransferRequestDTO {

    /** 이체 금액 */
    @NotNull(message = "이체 금액은 필수입니다.")
    @Positive(message = "이체 금액은 0보다 커야 합니다.")
    private Long acctTxntBalance;

    /** 출금 은행 코드 */
    @NotBlank(message = "출금 은행 코드는 필수입니다.")
    @Size(max = 3, message = "은행 코드는 3자리입니다.")
    private String fromBankCode;

    /** 출금 계좌번호 */
    @NotBlank(message = "출금 계좌번호는 필수입니다.")
    @Size(max = 60, message = "계좌번호는 60자를 초과할 수 없습니다.")
    private String fromAcctNo;

    /** 입금 은행 코드 */
    @NotBlank(message = "입금 은행 코드는 필수입니다.")
    @Size(max = 3, message = "은행 코드는 3자리입니다.")
    private String toBankCode;

    /** 입금 계좌번호 */
    @NotBlank(message = "입금 계좌번호는 필수입니다.")
    @Size(max = 60, message = "계좌번호는 60자를 초과할 수 없습니다.")
    private String toAcctNo;

    /** 수취인 이름 (예금주 표시명) */
    @NotBlank(message = "예금주명은 필수입니다.")
    @Size(max = 50, message = "예금주명은 50자를 초과할 수 없습니다.")
    private String acctHolder;
}