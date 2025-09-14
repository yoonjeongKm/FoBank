export interface CardProduct {
  cardUniqueNo: string; // 카드 고유 번호
  cardPrdNm: string; // 카드 상품명
  cardPrdDscrpt: string; // 카드 상품 정보
  baselinePerformance: string; // 기준 실적
  cardPrdLogoUrl: string; // 카드 상품 이미지 URL
  createAvailability: boolean; // 생성 가능 여부
  cardCreateUrl: string; // 상품 개설 URL
  maxBenefitLimit: string; // 최대 혜택 한도
}

export interface CardBenefit {
  benefitCtgId: string;
  benefitCtgNm: string;
  benefitDscrpt: string;
  dscntRate: string;
}

export interface CardIssuer {
  cardIssuerNm: string;
  cardIssuerLogoUrl: string;
}
