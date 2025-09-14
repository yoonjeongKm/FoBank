import { NoticeDetailItem, NoticeItem } from '@/features/notice/types/notice.model';

// 공지 검색 Response
export interface SearchNoticeResponse {
  status: number;
  message: string;
  data: NoticeItem[]; // 공지글 검색 결과 목록
}

// 공지 목록 Response
export interface NoticeListResponse {
  status: number;
  message: string;
  data: {
    page: number;
    size: number;
    total: number;
    acctPrdList: NoticeItem[]; // 공지 item 배열
  };
}

// 공지 상세조회 Response
export interface NoticeDetailResponse {
  status: number;
  message: string;
  data: NoticeDetailItem[]; // 상세 데이터 배열
}
