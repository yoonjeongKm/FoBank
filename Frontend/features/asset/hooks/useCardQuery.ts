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

/**
 * 내 카드 리스트 캐싱
 */
export function useMyCardList(params: GetMyCardListRequest) {
  return useQuery<GetMyCardListResponse['data']>({
    queryKey: [...ASSET_QUERY_KEYS.CARD.LIST, params],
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
export function useMyCardTransactionDetail(params: GetCardTransactionDetailRequest) {
  return useQuery<GetCardTransactionDetailResponse['data']>({
    queryKey: ASSET_QUERY_KEYS.CARD.TRANSACTION_DETAIL(params.cardNo, params.transactionUniqueNo),
    queryFn: () => getMyCardTransactionDetail(params),
  });
}
