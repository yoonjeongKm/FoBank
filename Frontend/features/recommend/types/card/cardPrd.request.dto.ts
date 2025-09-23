/**
 * 카드 상품 목록 조회(추천) 요청 DTO
 * - ctg : 카드혜택 카테고리
 * - baselinePerfor : 기준 실적
 * - dscntRate : 최소 할인률
 * - cardIssuer : 카드사
 * - page : 페이지 번호
 * - size : 페이지 사이즈
 */
export interface GetCardPrdListRequest {
  ctg: string | null;
  baselinePerformance: string | null;
  dscntRate: string | null;
  cardIssuer: string | null;
  page: number | null;
  size: number | null;
}

/**
 * 단일 카드 상품 상세 조회(추천) 요청 DTO
 * - cardUniqueNo : 카드 고유 번호
 */
export interface GetCardPrdDetailRequest {
  cardUniqueNo: string;
}
