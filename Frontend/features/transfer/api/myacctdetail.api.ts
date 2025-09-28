import axiosInstance from '@/features/shared/api/axiosInstance';

import type { MyAccountDetailResponse } from '../types/acctdetail.response';

/** Get /api/users/me/accounts/{acctNo} 계좌 정보 상세 */
export async function getMyAccountDetail(acctNo: string) {
  const { data } = await axiosInstance.get<MyAccountDetailResponse>(
    `/api/users/me/accounts/${acctNo}`,
  );
  return data.data;
}
