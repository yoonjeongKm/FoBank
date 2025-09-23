package com.fobank.backend.domain.transfer.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDateTime;

/**
 * 송금 응답 DTO
 */
@Getter
@Setter
@Builder
public class TransferResponseDTO {

    /** 거래 고유번호 */
    private Long acctTxntUniqueNo;

    /** 이체 금액 */
    private Long acctTxntBalance;

    /** 출금 은행 코드 */
    private String fromBankCode;

    /** 출금 은행 영문명 */
    private String fromBankNmEn;

    /** 출금 계좌번호 */
    private String fromAcctNo;

    /** 입금 은행 코드 */
    private String toBankCode;

    /** 입금 은행 영문명 */
    private String toBankNmEn;

    /** 입금 계좌번호 */
    private String toAcctNo;

    /** 수취인 이름 */
    private String acctHolder;

    /** 거래 발생일시 */
    private LocalDateTime acctTxntCreatedAt;
}