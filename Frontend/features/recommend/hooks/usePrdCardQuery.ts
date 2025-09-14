import { useQuery } from '@tanstack/react-query';
import { getRecommendCardList, getCardDetail } from '@/features/recommend/api/card.api';
import { GetCardPrdListRequest } from '@/features/recommend/types/card/cardPrd.request.dto';
import {
  GetCardPrdListResponse,
  GetCardPrdDetailResponse,
} from '@/features/recommend/types/card/cardPrd.response.dto';
import { cardQueryKeys } from '@/features/recommend/constants/prdQueryKeys';

// 카드 상품 목록 조회
export function useCardPrdList(params: GetCardPrdListRequest) {
  return useQuery<GetCardPrdListResponse['data']>({
    queryKey: [cardQueryKeys.CARD, cardQueryKeys.CARD_LIST, params],
    queryFn: () => getRecommendCardList(params),
  });
}

// 카드 상품 상세 조회
export function useCardPrdDetail(cardUniqueNo: string) {
  return useQuery<GetCardPrdDetailResponse['data']>({
    queryKey: [cardQueryKeys.CARD, cardQueryKeys.CARD_DETAIL, cardUniqueNo],
    queryFn: () => getCardDetail(cardUniqueNo),
    enabled: !!cardUniqueNo,
  });
}
