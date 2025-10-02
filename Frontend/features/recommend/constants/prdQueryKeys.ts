import type { GetAccountPrdListRequest } from '@/features/recommend/types/account/accountPrd.request.dto';

/**
 * React Query에서 사용하는 쿼리 키 상수 (my-card 전용)
 *
 * - CARD: 카드 관련 최상위 그룹
 * - LIST: 카드 상품 목록 조회 (params 포함 가능)
 * - DETAIL: 단일 카드 상품 상세 조회 (id 파라미터 포함)
 */
export const cardQueryKeys = {
  CARD: 'card', // 카드 그룹 키
  CARD_LIST: (params?: object) => ['card', 'list', params], // 카드 상품 목록 조회
  CARD_DETAIL: (cardId: string) => ['card', 'detail', cardId], // 카드 상세 조회 (id 기반)
};

/**
 * React Query에서 사용하는 쿼리 키 상수 (my-account 전용)
 *
 * - ACCOUNT: 계좌 관련 최상위 그룹
 * - LIST: 계좌 상품 목록 조회 (params 포함 가능)
 * - DETAIL: 단일 계좌 상품 상세 조회 (id 파라미터 포함)
 */
// accountQueryKeys.ts
export const accountQueryKeys = {
  ACCOUNT: 'account', // 계좌 그룹 키
  ACCOUNT_PRD: 'account-prd',
  ACCOUNT_LIST: (params: GetAccountPrdListRequest) => [
    'account',
    'list',
    params.rate,
    params.bankCode,
    params.page,
    params.size,
  ],
  ACCOUNT_DETAIL: (accountId: string) => ['account', 'detail', accountId], // 계좌 상세 조회 (id 기반)
};
