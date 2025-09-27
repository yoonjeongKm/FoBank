import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import {
  deleteMyAccount,
  getAvailableAccountList,
  getMyAccountDetail,
  getMyAccountList,
  getMyAccountTransactionDetail,
  getMyAccountTransactionList,
  linkingAccount,
  updateMainAccount,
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
/** 자산(계좌+카드) 한번에 가져오면서 개별 키에도 캐시 저장 */
import { useAuthStore } from '@/features/shared/store/authStore';

export function useMyAssetList(
  accountParams: GetMyAccountListRequest,
  cardParams: GetMyCardListRequest,
) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const query = useQuery({
    queryKey: [...ASSET_QUERY_KEYS.MY_ASSET_LIST, user?.phoneNo ?? null],
    queryFn: async () => {
      const [accountRes, cardRes] = await Promise.all([
        getMyAccountList(accountParams),
        getMyCardList(cardParams),
      ]);
      return { accounts: accountRes, cards: cardRes };
    },
    staleTime: 0,
    refetchOnMount: 'always',
  });

  useEffect(() => {
    if (!query.data) return;
    queryClient.setQueryData(
      [...ASSET_QUERY_KEYS.ACCOUNT.LIST, user?.phoneNo ?? null],
      query.data.accounts,
    );
    queryClient.setQueryData(
      [...ASSET_QUERY_KEYS.CARD.LIST, user?.phoneNo ?? null],
      query.data.cards,
    );
  }, [query.data, queryClient, user?.phoneNo]);

  return query;
}

/** 내 계좌 리스트 */
export function useMyAccountList(_params: GetMyAccountListRequest) {
  // params 없이 단일 키 정책 (위의 setQueryData와 동일 키)
  return useQuery<GetMyAccountListResponse['data']>({
    queryKey: [...ASSET_QUERY_KEYS.ACCOUNT.LIST],
    queryFn: () => getMyAccountList(_params),
  });
}

/** 내 계좌 상세 */
export function useMyAccountDetail(params: GetMyAccountDetailRequest) {
  return useQuery<GetMyAccountDetailResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.ACCOUNT.DETAIL(params.acctNo),
    queryFn: () => getMyAccountDetail(params),
  });
}

/** 계좌 거래 목록 */
export function useMyAccountTransactionList(params: GetMyAccountTransactionListRequest) {
  return useQuery<GetMyAccountTransactionListResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.ACCOUNT.TRANSACTIONS(params.acctNo),
    queryFn: () => getMyAccountTransactionList(params),
  });
}

/** 계좌 상세 + 거래 목록 */
export function useMyAccountTxAndDetail(
  detailParams: GetMyAccountDetailRequest,
  transactionListParms: GetMyAccountTransactionListRequest,
) {
  return useQuery({
    queryKey: [
      'my-account-tx-and-detail',
      detailParams.acctNo,
      transactionListParms.startDate,
      transactionListParms.endDate,
      transactionListParms.type,
    ],
    queryFn: async () => {
      const [detailRes, transactionListRes] = await Promise.all([
        getMyAccountDetail(detailParams),
        getMyAccountTransactionList(transactionListParms),
      ]);
      return { detail: detailRes, transactionList: transactionListRes };
    },
  });
}

/** 계좌 거래 상세 – enabled 옵션 반영 */
export function useMyAccountTransactionDetail(
  params: GetMyAccountTransactionDetailRequest,
  options?: { enabled?: boolean },
) {
  return useQuery<GetMyAccountTransactionDetailResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.ACCOUNT.TRANSACTION_DETAIL(params.acctNo, params.acctTxntUniqueNo),
    queryFn: () => getMyAccountTransactionDetail(params),
    enabled: options?.enabled ?? true,
  });
}

/** 연결 가능한 계좌 */
export function useAvailableAccountList() {
  return useQuery({
    queryKey: ['available-accounts'],
    queryFn: () => getAvailableAccountList(),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

/** 계좌 연결 해지 */
export function useDeleteMyAccount() {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, string>({
    mutationFn: (acctNo: string) => deleteMyAccount({ acctNo }),
    onSuccess: (_data, acctNo) => {
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.LIST });
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.DETAIL(acctNo) });
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST });
    },
  });
}

/** 계좌 연동 */
export function useLinkingAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => linkingAccount(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.LIST });
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST });
      queryClient.invalidateQueries({ queryKey: ['available-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['userInfo'] });
    },
  });
}

export function useUpdatePrimaryAccount(acctId: number) {
  const queryClient = useQueryClient();
  const { setPrimaryAccount } = useAuthStore();

  return useMutation({
    mutationFn: () => updateMainAccount(acctId),
    onSuccess: () => {
      // Zustand에 주계좌 ID 업데이트
      setPrimaryAccount(acctId);

      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.LIST });
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST });
    },
  });
}

/** 계좌 별칭 수정 */
/** Update account nickname */
export function useUpdateMyAccountNickname() {
  const queryClient = useQueryClient();

  return useMutation<AccountNickPatchResponse, Error, AccountNickPatchRequest>({
    mutationFn: ({ acctNo, acctNick }) => updateMyAccountNickname({ acctNo, acctNick }),
    onSuccess: (_data, variables) => {
      const acctNo = variables.acctNo;

      // ✅ Account list, mypage list
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.LIST });
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST });

      // ✅ Account detail
      queryClient.invalidateQueries({
        queryKey: ASSET_QUERY_KEYS.ACCOUNT.DETAIL(acctNo),
      });

      // ✅ Account transactions
      queryClient.invalidateQueries({
        queryKey: ASSET_QUERY_KEYS.ACCOUNT.TRANSACTIONS(acctNo),
      });

      // ✅ Combined detail + transactions query
      queryClient.invalidateQueries({
        queryKey: ['my-account-tx-and-detail', acctNo],
      });
    },
  });
}
