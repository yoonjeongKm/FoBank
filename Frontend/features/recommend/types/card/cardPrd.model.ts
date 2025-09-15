import { ImageSourcePropType } from 'react-native';

export interface CardProduct {
  cardUniqueNo: string; // 카드 고유 번호
  cardPrdNm: string; // 카드 상품명
  cardPrdDscrpt: string | null; // 카드 상품 정보
  baselinePerformance: string | null; // 기준 실적
  cardPrdLogoUrl: ImageSourcePropType | null; // string + 로컬 이미지 모두 지원 나중에 수정할거임 목업을 위한거
  createAvailability: boolean; // 생성 가능 여부
  cardCreateUrl: string | null; // 상품 개설 URL
  maxBenefitLimit: string | null; // 최대 혜택 한도
}

export interface CardBenefit {
  benefitCtgId: string;
  benefitCtgNm: string;
  benefitDscrpt: string | null;
  dscntRate: string | null;
}

export interface CardIssuer {
  cardIssuerNm: string;
  cardIssuerLogoUrl: ImageSourcePropType; // 추후에 수정
}
