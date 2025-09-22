import axiosInstance from '@/features/shared/api/axiosInstance';

import type { MyCardListResponse } from '../types/card/mycard.response';

// /api/users/me/cards 카드목록조회 get
export async function getMyCardList(): Promise<MyCardListResponse['data']> {
  const { data } = await axiosInstance.get<MyCardListResponse>(`/api/users/me/cards`);
  return data.data;
}
