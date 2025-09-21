package com.fobank.backend.domain.account.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

/**
 * 계좌 입금/출금 응답 DTO
 */
@Getter
@Setter
@Builder
public class TransactionResponseDTO {

    /** 거래 고유번호 */
    private Long txntUniqueNo;

    /** 계좌번호 */
    private String acctNo;

    /** 거래 금액 */
    private Long txntBalance;

    /** 거래일시 */
    private String txntDate;

    /** 거래 유형 */
    private String txntType;

    /** 거래 요약 */
    private String txntSummary;
}