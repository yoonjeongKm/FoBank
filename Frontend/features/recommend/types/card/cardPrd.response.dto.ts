import {
  CardBenefit,
  CardIssuer,
  CardProduct,
} from '@/features/recommend/types/card/cardPrd.model';

export interface GetCardPrdListResponse {
  status: number; // HTTP 상태 코드
  message: string; // 응답 메시지
  data: {
    page: number;
    size: number;
    total: number;
    cardPrdList: CardProduct[];
  };
}

export interface GetCardPrdDetailResponse {
  status: number;
  message: string;
  data: {
    cardUniqueNo: string;
    cardPrdNm: string;
    cardPrdDscrpt: string;
    baselinePerformance: string;
    cardPrdImgUrl: string;
    createAvail: boolean;
    cardCreateUrl: string;
    maxBenefitLimit: string;
    benefit: CardBenefit[];
    cardIssuer: CardIssuer[];
  };
}
