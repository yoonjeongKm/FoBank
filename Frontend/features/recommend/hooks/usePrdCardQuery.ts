import { useQuery } from '@tanstack/react-query';

import { getCardDetail, getRecommendCardList } from '@/features/recommend/api/card.api';
import { cardQueryKeys } from '@/features/recommend/constants/prdQueryKeys';
import type {
  GetCardPrdDetailRequest,
  GetCardPrdListRequest,
} from '@/features/recommend/types/card/cardPrd.request.dto';
import type {
  GetCardPrdDetailResponse,
  GetCardPrdListResponse,
} from '@/features/recommend/types/card/cardPrd.response.dto';

/** 카드 상품 목록 캐싱 */
export function useCardPrdList(params: GetCardPrdListRequest) {
  return useQuery<GetCardPrdListResponse['data']>({
    queryKey: cardQueryKeys.CARD_LIST(params), // params 기반 캐싱
    queryFn: () => getRecommendCardList(params),
  });
}

/** 카드 상품 상세 캐싱 */
export function useCardPrdDetail(params: GetCardPrdDetailRequest) {
  return useQuery<GetCardPrdDetailResponse['data']>({
    queryKey: cardQueryKeys.CARD_DETAIL(params.cardUniqueNo), // uniqueNo 기반 캐싱
    queryFn: () => getCardDetail(params),
    enabled: !!params.cardUniqueNo,
  });
}
