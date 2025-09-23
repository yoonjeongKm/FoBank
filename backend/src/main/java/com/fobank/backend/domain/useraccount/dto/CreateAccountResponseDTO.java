package com.fobank.backend.domain.useraccount.dto;

import lombok.Builder;
import lombok.Getter;

/**
 * 계좌 생성 응답 DTO
 */
@Getter
@Builder
public class CreateAccountResponseDTO {

    private String bankCode;        // 은행코드
    private String accountNo;       // 생성된 계좌번호
    private CurrencyInfo currency;  // 통화정보

    @Getter
    @Builder
    public static class CurrencyInfo {
        private String currency;     // 통화코드 (KRW)
        private String currencyName; // 통화명 (원화)
    }
}