/**
 * 공지글 상세 조회 요청 DTO
 * - noticeId : 공지글 ID
 */
export interface NoticeDetailRequest {
  noticeId: number;
}

/**
 * 공지글 목록 조회 & 검색 요청 DTO
 * - page : 페이지 번호
 * - size : 한페이지당 출력될 목록 갯수
 * - ctgId : [{Visa, 1}, {Healthcare,2}, {Tax,3}, {Safety,4}, {Housing,5}, {Jobs,6}, {Others,7}]
 * - keyword : 검색어
 */
export interface NoticeListRequest {
  page?: number;
  size?: number;
  ctgId?: number;
  keyword?: string;
}
