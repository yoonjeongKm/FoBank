import { useQuery } from '@tanstack/react-query';

import {
  getMyCardDetail,
  getMyCardList,
  getMyCardTransactionDetail,
  getMyCardTransactionList,
} from '@/features/asset/api/card.api';
import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';
import type {
  GetCardTransactionDetailRequest,
  GetCardTransactionListRequest,
  GetMyCardDetailRequest,
  GetMyCardListRequest,
} from '@/features/asset/types/card/myCard.request.dto';
import type {
  GetCardTransactionDetailResponse,
  GetCardTransactionListResponse,
  GetMyCardDetailResponse,
  GetMyCardListResponse,
} from '@/features/asset/types/card/myCard.response.dto';
import { GetMyAccountTransactionListRequest } from '@/features/asset/types/account/myAcct.request.dto';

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
  return useQuery<GetMyCardTransactionListResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.CARD.TRANSACTIONS(params.cardNo),
    queryFn: () => getMyCardTransactionList(params),
  });
}

/**
 * 카드 사용 내역 상세 조회 캐싱 훅
 */
export function useMyCardTransactionDetail(
  params: GetMyCardTransactionDetailRequest,
  options?: { enabled?: boolean }
) {
  return useQuery<GetMyCardTransactionDetailResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.CARD.TRANSACTION_DETAIL(params.cardNo, params.transactionUniqueNo),
    queryFn: () => getMyCardTransactionDetail(params),
    enabled: options?.enabled ?? true,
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