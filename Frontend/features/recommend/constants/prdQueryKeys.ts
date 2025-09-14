/**
 * React Query에서 사용하는 쿼리 키 상수 (card 상품 전용)
 *
 * - CARD: 카드 관련 최상위 그룹
 * - LIST: 카드 상품 목록 조회
 * - DETAIL: 단일 카드 상품 상세 조회
 */
const cardQueryKeys = {
  CARD: 'card', // 카드 그룹 키
  CARD_LIST: 'cardList', // 카드 상품 목록 조회
  CARD_DETAIL: 'cardDetail', // 카드 상품 상세 조회
};

export { cardQueryKeys };
