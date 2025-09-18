/**
 * React Query에서 사용하는 쿼리 키 상수 (my-card 상품 전용)
 *
 * - CARD: 카드 관련 최상위 그룹
 * - LIST: 카드 상품 목록 조회
 * - DETAIL: 단일 카드 상품 상세 조회
 */
export const assetQueryKeys = {
  ASSET: 'asset', // 최상위
  MY_ASSET_LIST: 'myAsset', // 내 자산 목록 조회 (계좌 + 카드)리스트
  MY_ACCOUNT_LIST: 'myAccount', // 내 계좌 목록 조회
  MY_CARD_LIST: 'myCard', // 내 카드 목록 조회
};
