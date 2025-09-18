/**
 * React Query에서 사용하는 쿼리 키 상수 (my-card 상품 전용)
 *
 * - CARD: 카드 관련 최상위 그룹
 * - LIST: 카드 상품 목록 조회
 * - DETAIL: 단일 카드 상품 상세 조회
 */
export const cardQueryKeys = {
  CARD: 'card', // 카드 그룹 키
  CARD_LIST: 'cardList', // 카드 상품 목록 조회
  CARD_DETAIL: 'cardDetail', // 카드 상품 상세 조회
};

/**
 * React Query에서 사용하는 쿼리 키 상수 (my-card 상품 전용)
 *
 * - Account: 카드 관련 최상위 그룹
 * - LIST: 카드 상품 목록 조회
 * - DETAIL: 단일 카드 상품 상세 조회
 */
export const accountQueryKeys = {
  ACCOUNT: 'my-account', // 계좌 그룹 키
  ACCOUNT_LIST: 'accountList', // 계좌 상품 목록 조회
  ACCOUNT_DETAIL: 'accountDetail', // 계좌 상품 상세 조회
};
