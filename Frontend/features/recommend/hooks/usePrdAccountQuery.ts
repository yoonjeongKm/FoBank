import { useQuery } from '@tanstack/react-query';

import { getPrdAccountDetail, getPrdAccountList } from '@/features/recommend/api/acoount.api';
import { accountQueryKeys } from '@/features/recommend/constants/prdQueryKeys';
import type { GetAccountPrdListRequest } from '@/features/recommend/types/account/accountPrd.request.dto';
import type {
  GetAccountPrdDetailResponse,
  GetAccountPrdListResponse,
} from '@/features/recommend/types/account/accountPrd.response.dto';

// 계좌 상품 목록 조회
export function useAccountPrdList(params: GetAccountPrdListRequest) {
  return useQuery<GetAccountPrdListResponse['data']>({
    queryKey: accountQueryKeys.ACCOUNT_LIST(params),
    queryFn: () => getPrdAccountList(params),
    placeholderData: (prev) => prev, // v5
  });
}
// 계좌 상품 상세 조회
export function useAccountPrdDetail(acctPrdId: number) {
  return useQuery<GetAccountPrdDetailResponse['data']>({
    queryKey: accountQueryKeys.ACCOUNT_DETAIL(acctPrdId.toString()), // productCode 기반 캐싱
    queryFn: () => getPrdAccountDetail(acctPrdId),
    enabled: !!acctPrdId,
  });
}
