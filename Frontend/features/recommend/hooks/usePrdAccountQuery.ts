import { GetAccountPrdListRequest } from '@/features/recommend/types/account/accountPrd.request.dto';
import { useQuery } from '@tanstack/react-query';
import {
  GetAccountPrdDetailResponse,
  GetAccountPrdListResponse,
} from '@/features/recommend/types/account/accountPrd.response.dto';
import { getPrdAccountDetail, getPrdAccountList } from '@/features/recommend/api/acoount.api';
import { accountQueryKeys } from '@/features/recommend/constants/prdQueryKeys';

// 계좌 상품 목록 조회
export function useAccountPrdList(params: GetAccountPrdListRequest) {
  return useQuery<GetAccountPrdListResponse['data']>({
    queryKey: [accountQueryKeys.ACCOUNT, accountQueryKeys.ACCOUNT_LIST, params],
    queryFn: () => getPrdAccountList(params),
  });
}

// 계좌 상품 상세 조회
export function useAccountPrdDetail(accountProductCode: string) {
  return useQuery<GetAccountPrdDetailResponse['data']>({
    queryKey: [accountQueryKeys.ACCOUNT, accountQueryKeys.ACCOUNT_DETAIL, accountProductCode],
    queryFn: () => getPrdAccountDetail(accountProductCode),
    enabled: !!accountProductCode,
  });
}
