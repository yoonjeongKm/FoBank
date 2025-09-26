import axiosInstance from '@/features/shared/api/axiosInstance';

import type { BankListResponse } from '../types/banklist.response';

// get api/banks
export async function getBankList(): Promise<BankListResponse['data']> {
  const { data } = await axiosInstance.get<BankListResponse>('/api/banks'); // 엔드포인트는 실제 값으로
  return data.data;
}
