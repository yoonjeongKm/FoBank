// 공지글 객체
export interface NoticeItem {
  noticeId: number; // 공지 id
  title: string; // 제목
  createdAt: string; // 생성 일시 (ISO 8601 문자열)
  ctgId: number; // 카테고리 id
  ctgNm: string; // 카테고리명
}

// 공지 검색 요청 DTO
export interface SearchNoticeRequest {
  keyword: string; // 검색 키워드 (필수)
}
// 공지 검색 응답 DTO
export interface SearchNoticeResponse {
  status: number; // HTTP 상태 코드
  message: string; // 응답 메시지
  data: NoticeItem[]; // 공지글 검색 결과 목록
}

// 공지 목록 응답 DTO
export interface NoticeListResponse {
  status: number;
  message: string;
  data: {
    page: number;
    size: number;
    total: number;
    acctPrdList: NoticeItem[];
  };
}
