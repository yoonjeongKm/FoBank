package com.fobank.backend.domain.transaction.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

/**
 * 거래 내역 상세 조회 응답 DTO
 */
@Getter
@Setter
@Builder
public class TransactionDetailResponseDTO {

    /** 거래 고유번호 */
    private String acctTxntUniqueNo;

    /** 거래 유형 */
    private String acctTxntType;

    /** 거래 금액 (입금: +, 출금: -) */
    private String acctTxntBalance;

    /** 거래 후 잔액 */
    private String balanceAfter;

    /** 거래 발생일시 */
    private String acctTxntCreatedAt;

    /** 표시명 (이체: 상대방 예금주명, 일반: 거래 메모) */
    private String displayName;

    /** 입금처 정보 */
    private TransactionPartyInfo depositSource;

    /** 출금처 정보 */
    private TransactionPartyInfo withdrawalSource;

    /**
     * 거래 당사자 정보 (입금처/출금처)
     */
    @Getter
    @Setter
    @Builder
    public static class TransactionPartyInfo {

        /** 은행 영문명 */
        private String bankNmEn;

        /** 계좌번호 */
        private String accountNo;
    }
}