package com.fobank.backend.domain.usercard.dto;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CardCreateResponseDTO {

    private String cardNo;               // 발급 카드번호
    private String cvc;                  // CVC
    private String cardUniqueNo;         // 카드 상품 고유번호
    private String cardIssuerCode;       // 카드사 코드
    private String cardIssuerName;       // 카드사 이름
    private String cardName;             // 카드명
    private String baselinePerformance;  // 기준 실적
    private String maxBenefitLimit;      // 혜택 한도
    private String cardDescription;      // 카드 설명
    private String cardExpiryDate;       // 만료일
    private String withdrawalAccountNo;  // 출금 계좌번호
    private String withdrawalDate;       // 출금일
}

