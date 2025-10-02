import axiosInstance from '@/features/shared/api/axiosInstance';

import type { AcctHolderRequest } from '../types/acctholder.request';
import type { AcctHolderResponse } from '../types/acctholder.response';

//post  /api/accounts/holder  계좌 예금주 조회
export async function checkAcctHolder(
  body: AcctHolderRequest,
): Promise<AcctHolderResponse['data']> {
  const { data } = await axiosInstance.post<AcctHolderResponse>(`/api/accounts/holder`, body);
  return data.data;
}
