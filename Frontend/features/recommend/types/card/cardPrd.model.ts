import type { ImageSourcePropType } from 'react-native';

/**
 * 카드 상품
 * - cardUniqueNo : 카드 고유번호
 * - cardPrdNm : 카드 상품명
 * - cardPrdDscrpt : 카드 정보
 * - baselinePerformance : 기준 실적
 * - cardPrdLogoUrl : 카드 상품이미지 url
 * - createAvailability : 생성 가능 여부
 * - cardCreateUrl : 상품 개설 URL
 * - cardIssuerNmEn : 카드사 영문명
 */
export interface CardProduct {
  cardUniqueNo: string;
  cardPrdNm: string;
  cardPrdDscrpt: string | null;
  baselinePerformance: string | null;
  cardPrdLogoUrl: ImageSourcePropType | null;
  createAvailability: boolean;
  cardCreateUrl: string | null;
  cardIssuerNmEn: string | null;
}

/**
 * 카드 혜택
 * - benefitCtgId : 카드 혜택 카테고리 id
 * - benefitCtgNm : 카드 혜택명
 * - benefitDscrpt : 혜택 설명
 * - dscntRate : 할인율
 */
export interface CardBenefit {
  benefitCtgId: string;
  benefitCtgNm: string;
  benefitDscrpt: string | null;
  dscntRate: string | null;
}

/**
 * 카드사
 * - cardIssuerNmEn : 카드사명
 * - cardIssuerLogoUrl : 카드사 로고 url
 */
export interface CardIssuer {
  cardIssuerNmEn: string;
  cardIssuerLogoUrl: ImageSourcePropType; // 추후에 수정
}
