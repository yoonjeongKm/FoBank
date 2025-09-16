import type { GetMyAccountListRequest } from '@/features/asset/types/account/myAcct.request.dto';
import type { GetMyAccountListResponse } from '@/features/asset/types/account/myAcct.response.dto';
import axiosInstance from '@/features/shared/utils/axios';

// Get /api/users/me/accounts?type={type}&page={page}&size={size} 계좌 목록 조회
export async function getMyAccountList(
  params: GetMyAccountListRequest,
): Promise<GetMyAccountListResponse['data']> {
  const { data } = await axiosInstance.get<GetMyAccountListResponse>('/api/accounts', {
    params,
  });
  return data.data;
}
