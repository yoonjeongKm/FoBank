import type { GetMyCardListResponse } from '@/features/asset/types/card/myCard.response.dto';
import type { GetMyCardListRequest } from '@/features/asset/types/card/myCard.request.dto';
import axiosInstance from '@/features/shared/utils/axios';

// Get /api/users/me/cards 카드 목록 조회
export async function getMyCardList(
  params: GetMyCardListRequest,
): Promise<GetMyCardListResponse['data']> {
  const { data } = await axiosInstance.get<GetMyCardListResponse>('/api/cards', {
    params,
  });
  return data.data;
}
