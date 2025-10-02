import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/features/shared/store/authStore';

import {
  getAvailableLinkCardList,
  getMyCardDetail,
  getMyCardList,
  getMyCardTransactionDetail,
  getMyCardTransactionList,
  LinkCard,
  updateMainCard,
} from '@/features/asset/api/card.api';
import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';
import type {
  GetCardTransactionDetailRequest,
  GetCardTransactionListRequest,
  GetMyCardDetailRequest,
  GetMyCardListRequest,
  PostCardLinkRequest,
} from '@/features/asset/types/card/myCard.request.dto';
import type {
  GetCardTransactionDetailResponse,
  GetCardTransactionListResponse,
  GetMyCardDetailResponse,
  GetMyCardListResponse,
} from '@/features/asset/types/card/myCard.response.dto';

/**
 * 내 카드 리스트 캐싱
 */
export function useMyCardList(params: GetMyCardListRequest) {
  return useQuery<GetMyCardListResponse['data']>({
    queryKey: [...ASSET_QUERY_KEYS.CARD.LIST],
    queryFn: () => getMyCardList(params),
  });
}

/**
 * 카드 상세 조회 캐싱 훅
 */
export function useMyCardDetail(cardNo: GetMyCardDetailRequest) {
  return useQuery<GetMyCardDetailResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.CARD.DETAIL(cardNo.cardNo),
    queryFn: () => getMyCardDetail(cardNo),
  });
}

/**
 * 카드 사용 내역 목록 캐싱 훅
 */
export function useMyCardTransactionList(params: GetCardTransactionListRequest) {
  return useQuery<GetCardTransactionListResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.CARD.TRANSACTIONS(params.cardNo),
    queryFn: () => getMyCardTransactionList(params),
  });
}

/**
 * 카드 사용 내역 상세 조회 캐싱 훅
 */
export function useMyCardTransactionDetail(
  params: GetCardTransactionDetailRequest,
  options?: { enabled?: boolean },
) {
  return useQuery<GetCardTransactionDetailResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.CARD.TRANSACTION_DETAIL(params.cardNo, params.transactionUniqueNo),
    queryFn: () => getMyCardTransactionDetail(params),
    enabled: options?.enabled ?? true,
  });
}

/**
 * 카드 연결 가능 내역 리스트
 */
export function useAvailableLinkCardList() {
  return useQuery({
    queryKey: ['available-link-cards'],
    queryFn: () => getAvailableLinkCardList(),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

/**
 * 카드 상세, 카드 거래내역
 */
export function useMyCardTxAndDetail(
  detailParams: GetMyCardDetailRequest,
  transactionListParams: GetCardTransactionListRequest,
) {
  return useQuery({
    queryKey: [
      'my-card-tx-and-detail',
      detailParams.cardNo,
      transactionListParams.cardNo,
      transactionListParams.startDate,
      transactionListParams.endDate,
    ],
    queryFn: async () => {
      const [detailRes, transactionListRes] = await Promise.all([
        getMyCardDetail(detailParams),
        getMyCardTransactionList(transactionListParams),
      ]);
      return { detail: detailRes, transactionList: transactionListRes };
    },
  });
}

export function useLinkingCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => LinkCard(),
    onSuccess: () => {
      // 카드 목록 갱신
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.CARD.LIST });

      // 내 자산(계좌+카드 통합) 갱신
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST });

      // 연결 가능한 카드 목록 갱신
      queryClient.invalidateQueries({ queryKey: ['available-link-cards'] });
      queryClient.invalidateQueries({ queryKey: ['userInfo'] });
    },
  });
}

export function useUpdatePrimaryCard(cardId: number) {
  const queryClient = useQueryClient();
  const { setPrimaryCard } = useAuthStore();

  return useMutation({
    mutationFn: () => updateMainCard(cardId),
    onSuccess: () => {
      // Zustand에 주카드 ID 업데이트
      setPrimaryCard(cardId);

      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.CARD.LIST });
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST });
    },
  });
}
