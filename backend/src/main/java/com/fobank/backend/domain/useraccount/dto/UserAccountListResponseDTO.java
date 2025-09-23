package com.fobank.backend.domain.useraccount.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * 사용자 계좌 목록 조회 응답 DTO
 * - 전체 계좌 총액과 계좌 상세 정보를 포함합니다.
 */
@Getter
@Setter
@Builder
public class UserAccountListResponseDTO {

    /**
     * 전체 계좌 총액
     * - SSAFY OpenAPI 응답의 계좌 잔액 합산 값
     */
    private String totalBalance;

    /**
     * 계좌 목록
     */
    private List<AccountResponseDTO> accounts;

    /**
     * 개별 계좌 응답 DTO
     */
    @Getter
    @Setter
    @Builder
    public static class AccountResponseDTO {

        /** 계좌 ID (user_account.acct_id) */
        private Long acctId;

        /** 계좌번호 */
        private String acctNo;

        /** 계좌 별칭 (사용자가 직접 입력한 값, 없으면 null) */
        private String acctNick;

        /** 계좌 상품 영문명 */
        private String acctPrdNmEn;

        /** 계좌 잔액 (SSAFY OpenAPI에서 조회된 값) */
        private String acctBalance;

        /** 주계좌 여부 (true = 주계좌, false = 일반계좌) */
        private Boolean isPrimary;

        /** 은행 정보 */
        private BankDTO bank;

        /**
         * 은행 정보 DTO
         */
        @Getter
        @Setter
        @Builder
        public static class BankDTO {

            /** 은행 영문명 */
            private String bankNmEn;

            /** 은행 코드 */
            private String bankCode;

            /** 은행 로고 URL */
            private String bankLogoUrl;
        }
    }
}
