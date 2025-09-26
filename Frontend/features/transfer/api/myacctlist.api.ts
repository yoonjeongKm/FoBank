import axiosInstance from '@/features/shared/api/axiosInstance';

import type { MyAccountListResponse } from '../types/myacctlist.response';

export interface MyList {
  excludeAcctNo: string;
}

//get /api/users/me/accounts
export async function getMyAccountList(params: MyList): Promise<MyAccountListResponse['data']> {
  const { data } = await axiosInstance.get<MyAccountListResponse>(`/api/users/me/accounts`, {
    params,
  });
  return data.data;
}
