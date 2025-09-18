/**
 * React Query에서 사용하는 쿼리 키 상수 (ASSET 전용)
 *
 * - 구조: ['ASSET', ...세부 키]
 */
export const ASSET_QUERY_KEYS = {
  ASSET: ['ASSET'] as const,

  MY_ASSET_LIST: ['ASSET', 'MY_ASSET_LIST'] as const,

  ACCOUNT: {
    ROOT: ['ASSET', 'ACCOUNT'] as const,
    LIST: ['ASSET', 'ACCOUNT', 'LIST'] as const,
    DETAIL: (acctNo: string) => ['ASSET', 'ACCOUNT', 'DETAIL', acctNo] as const,
    TRANSACTIONS: (acctNo: string) => ['ASSET', 'ACCOUNT', acctNo, 'TRANSACTIONS'] as const,
    TRANSACTION_DETAIL: (acctNo: string, txntNo: string) =>
      ['ASSET', 'ACCOUNT', acctNo, 'TRANSACTION_DETAIL', txntNo] as const,
  },

  CARD: {
    ROOT: ['ASSET', 'CARD'] as const,
    LIST: ['ASSET', 'CARD', 'LIST'] as const,
    DETAIL: (cardNo: string) => ['ASSET', 'CARD', 'DETAIL', cardNo] as const,
    TRANSACTIONS: (cardNo: string) => ['ASSET', 'CARD', cardNo, 'TRANSACTIONS'] as const,
    TRANSACTION_DETAIL: (cardNo: string, txntNo: string) =>
      ['ASSET', 'CARD', cardNo, 'TRANSACTION', txntNo] as const,
  },
};
