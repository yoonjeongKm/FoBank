import type { ImageSourcePropType } from 'react-native';

import type {
  CardBenefit,
  CardIssuer,
  CardProduct,
} from '@/features/recommend/types/card/cardPrd.model';

/**
 * 카드 상품 목록 조회(추천) 응답 DTO
 * - page : 페이지 번호
 * - size : 페이지 사이즈
 * - total : 총 컨텐츠 개수
 * - cardPrdList : 카드 상품 목록
 */
export interface GetCardPrdListResponse {
  status: number;
  message: string;
  data: {
    page: number;
    size: number;
    total: number;
    cardPrdList: CardProduct[];
  };
}

/**
 * 단일 카드 상품 상세 조회(추천) 응답 DTO
 * - cardUniqueNo : 카드 고유 번호
 * - cardPrdNm : 카드 상품명
 * - cardPrdDscrpt : 카드 정보
 * - baselinePerformance : 기준 실적
 * - cardPrdImgUrl : 카드 상품 이미지 url
 * - createAvail : 생성 가능 여부
 * - cardCreateUrl : 상품 개설 url
 * - maxBenefitLimit : 최대 혜택 한도
 * - benefit : 상품 혜택 목록
 * - cardIssuer : 카드사
 */
export interface GetCardPrdDetailResponse {
  status: number;
  message: string;
  data: {
    cardUniqueNo: string;
    cardPrdNm: string;
    cardPrdDscrpt: string | null;
    baselinePerformance: string | null;
    cardPrdImgUrl: ImageSourcePropType | null;
    createAvail: boolean;
    cardCreateUrl: string | null;
    maxBenefitLimit: string | null;
    benefit: CardBenefit[];
    cardIssuer: CardIssuer[];
  };
}
