import {
  CardBenefit,
  CardIssuer,
  CardProduct,
} from '@/features/recommend/types/card/cardPrd.model';
import { ImageSourcePropType } from 'react-native';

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
