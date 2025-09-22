package com.fobank.backend.domain.transaction.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

/**
 * 계좌 거래 내역 조회 응답 DTO
 */
@Getter
@Setter
@Builder
public class TransactionListResponseDTO {

    /** 현재 페이지 번호 */
    private Integer page;

    /** 페이지 크기 */
    private Integer size;

    /** 전체 거래 내역 수 */
    private Integer total;

    /** 계좌번호 */
    private String accountNo;

    /** 계좌 별칭 */
    private String acctNick;

    /** 계좌 상품명 (영문) */
    private String acctPrdNmEn;

    /** 계좌 잔액 */
    private String acctBalance;

    /** 적용 금리 */
    private BigDecimal appliedInterRate;

    /** 거래 내역 목록 */
    private List<TransactionDetailDTO> acctTxntList;

    /**
     * 거래 내역 상세 DTO
     */
    @Getter
    @Setter
    @Builder
    public static class TransactionDetailDTO {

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
    }
}