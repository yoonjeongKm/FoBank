/**
 * 계좌 상품 목록 조회(추천용) 요청 DTO
 * - page : 페이지 번호
 * - size : 페이지당 항목 수
 * - rate : 이율 필터링
 */
export interface GetAccountPrdListRequest {
  bankCode: string;
  page?: number;
  size?: number;
  rate?: string;
}
