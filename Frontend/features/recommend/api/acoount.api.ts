import { GetAccountPrdListRequest } from '@/features/recommend/types/account/accountPrd.request.dto';
import axiosInstance from '@/features/shared/utils/axios';
import {
  GetAccountPrdDetailResponse,
  GetAccountPrdListResponse,
} from '@/features/recommend/types/account/accountPrd.response.dto';

// Get /api/account/products?page=1&size=10&rate=1-2,2-3,3- 계좌 상품 목록 조회 (추천용)
export async function getPrdAccountList(
  params: GetAccountPrdListRequest,
): Promise<GetAccountPrdListResponse['data']> {
  const { data } = await axiosInstance.get<GetAccountPrdListResponse>('/api/account/products');
  return data.data;
}

// GET /api/account/products/{accountProductCode} 계좌 상품 상세 조회 (추천용)
export async function getPrdAccountDetail(accountProductCode: string) {
  const { data } = await axiosInstance.get<GetAccountPrdDetailResponse>(
    `/api/cards/products/${accountProductCode}`,
  );
  return data.data;
}
