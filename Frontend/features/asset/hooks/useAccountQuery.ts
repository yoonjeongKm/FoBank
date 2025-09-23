import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  deleteMyAccountNickname,
  getMyAccountDetail,
  getMyAccountList,
  getMyAccountTransactionDetail,
  getMyAccountTransactionList,
  updateMyAccountNickname,
} from '@/features/asset/api/asset.api';
import { getMyCardList } from '@/features/asset/api/card.api';
import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';
import type {
  AccountNickPatchRequest,
  GetMyAccountDetailRequest,
  GetMyAccountListRequest,
  GetMyAccountTransactionDetailRequest,
  GetMyAccountTransactionListRequest,
} from '@/features/asset/types/account/myAcct.request.dto';
import type {
  AccountNickPatchResponse,
  GetMyAccountDetailResponse,
  GetMyAccountListResponse,
  GetMyAccountTransactionDetailResponse,
  GetMyAccountTransactionListResponse,
} from '@/features/asset/types/account/myAcct.response.dto';
import type { GetMyCardListRequest } from '@/features/asset/types/card/myCard.request.dto';

/**
 * 자산 리스트 한번에 캐싱 (계좌 + 카드)
 */
export function useMyAssetList(
  accountParams: GetMyAccountListRequest,
  cardParams: GetMyCardListRequest,
) {
  return useQuery({
    queryKey: [...ASSET_QUERY_KEYS.MY_ASSET_LIST, accountParams, cardParams],
    queryFn: async () => {
      const [accountRes, cardRes] = await Promise.all([
        getMyAccountList(accountParams),
        getMyCardList(cardParams),
      ]);

      return {
        accounts: accountRes,
        cards: cardRes,
      };
    },
  });
}

/**
 * 내 계좌 리스트 캐싱
 */
export function useMyAccountList(params: GetMyAccountListRequest) {
  return useQuery<GetMyAccountListResponse['data']>({
    queryKey: [...ASSET_QUERY_KEYS.ACCOUNT.LIST, params],
    queryFn: () => getMyAccountList(params),
  });
}

/**
 * 내 계좌 상세 정보 캐싱
 */
export function useMyAccountDetail(params: GetMyAccountDetailRequest) {
  return useQuery<GetMyAccountDetailResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.ACCOUNT.DETAIL(params.acctNo),
    queryFn: () => getMyAccountDetail(params),
  });
}

/**
 * 계좌 거래 목록 캐싱
 */
export function useMyAccountTransactionList(params: GetMyAccountTransactionListRequest) {
  return useQuery<GetMyAccountTransactionListResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.ACCOUNT.TRANSACTIONS(params.acctNo),
    queryFn: () => getMyAccountTransactionList(params),
  });
}

/**
 * 계좌 detail, 거래 정보 한번에 가져오는 query
 * @param detailParams
 * @param transactionListParms
 */
export function useMyAccountTxAndDetail(
  detailParams: GetMyAccountDetailRequest,
  transactionListParms: GetMyAccountTransactionListRequest,
) {
  return useQuery({
    queryKey: [
      ASSET_QUERY_KEYS.ACCOUNT.DETAIL(detailParams.acctNo),
      ASSET_QUERY_KEYS.ACCOUNT.TRANSACTIONS(transactionListParms.acctNo),
    ],
    queryFn: async () => {
      const [detailRes, transactionListRes] = await Promise.all([
        getMyAccountDetail(detailParams),
        getMyAccountTransactionList(transactionListParms),
      ]);

      return {
        detail: detailRes,
        transactionList: transactionListRes,
      };
    },
  });
}

/**
 * 계좌 거래 상세 정보 캐싱
 */
export function useMyAccountTransactionDetail(params: GetMyAccountTransactionDetailRequest) {
  return useQuery<GetMyAccountTransactionDetailResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.ACCOUNT.TRANSACTION_DETAIL(params.acctNo, params.acctTxntUniqueNo),
    queryFn: () => getMyAccountTransactionDetail(params),
  });
}

/**
 * 계좌 연결 해지 쿼리 최신화
 * - 성공 시: 계좌 목록 + 상세 + 전체 자산 목록 캐시 무효화
 */
export function useDeleteMyAccountNickname() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (acctNo: string) => deleteMyAccountNickname({ acctNo }),
    onSuccess: (_data, acctNo) => {
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.LIST });

      queryClient.invalidateQueries({
        queryKey: ASSET_QUERY_KEYS.ACCOUNT.DETAIL(acctNo),
      });

      queryClient.invalidateQueries({
        queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST,
      });
    },
  });
}

/**
 * 계좌 별칭 수정
 * - 성공 시: 계좌 목록, 상세, 전체 자산 캐시 무효화
 */
export function useUpdateMyAccountNickname() {
  const queryClient = useQueryClient();

  return useMutation<
    AccountNickPatchResponse, // 성공 타입
    Error, // 에러 타입
    AccountNickPatchRequest // 변수 타입
  >({
    mutationFn: ({ acctNo, acctNick }: AccountNickPatchRequest) =>
      updateMyAccountNickname({ acctNo, acctNick }),

    onSuccess: (_data, { acctNo }) => {
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.LIST });

      queryClient.invalidateQueries({
        queryKey: ASSET_QUERY_KEYS.ACCOUNT.DETAIL(acctNo),
      });

      queryClient.invalidateQueries({
        queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST,
      });
    },
  });
}
