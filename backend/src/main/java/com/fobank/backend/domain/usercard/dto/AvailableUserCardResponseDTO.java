package com.fobank.backend.domain.usercard.dto;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AvailableUserCardResponseDTO {

    private String cardNo;               // 카드번호
    private String cvc;                  // CVC
    private String cardUniqueNo;         // 카드 고유번호
    private String cardIssuerCode;       // 카드사 코드
    private String cardIssuerName;       // 카드사명
    private String cardName;             // 카드 상품명
    private String baselinePerformance;  // 기준 실적
    private String maxBenefitLimit;      // 최대 혜택 한도
    private String cardDescription;      // 카드 설명
    private String cardExpiryDate;       // 유효기간
    private String withdrawalAccountNo;  // 출금 계좌번호
    private String withdrawalDate;       // 출금일
    private String cardPrdImgUrl; //카드 상품 이미지
}
