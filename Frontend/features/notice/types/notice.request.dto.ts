// 공지 검색 요청 DTO
export interface SearchNoticeRequest {
  keyword: string;
}

// 공지 상세조회 요청 DTO
export interface NoticeDetailRequest {
  noticeId: number;
}

// 공지 목록 조회 요청 DTO
export interface NoticeListRequest {
  page: number;
  size: number;
  filter?: string;
}
