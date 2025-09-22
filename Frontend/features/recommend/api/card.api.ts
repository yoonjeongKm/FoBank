import type {
  GetCardPrdDetailRequest,
  GetCardPrdListRequest,
} from '@/features/recommend/types/card/cardPrd.request.dto';
import type {
  GetCardPrdDetailResponse,
  GetCardPrdListResponse,
} from '@/features/recommend/types/card/cardPrd.response.dto';
import axiosInstance from '@/features/shared/api/axiosInstance';

/** GET /api/cards/products?category=주유&ctg=실적&size=10 카드 상품 목록 조회 (추천) */
export async function getRecommendCardList(params: GetCardPrdListRequest) {
  const { data } = await axiosInstance.get<GetCardPrdListResponse>('/api/cards/products', {
    params,
  });
  return data.data;
}

/** GET /api/cards/products/{cardUniqueNo} 단일 카드 상품 상세 조회 (추천) */
export async function getCardDetail(cardUniqueNo: GetCardPrdDetailRequest) {
  const { data } = await axiosInstance.get<GetCardPrdDetailResponse>(
    `/api/cards/products/${cardUniqueNo.cardUniqueNo}`,
  );
  return data.data;
}
