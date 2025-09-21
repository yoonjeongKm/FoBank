import type { Attachment, NoticeItem } from '@/features/notice/types/notice.model';

/**
 * 공지글 검색 응답 DTO
 * NOticeItem[] : 공지 객체 리스트
 */
export interface SearchNoticeResponse {
  status: number;
  message: string;
  data: NoticeItem[];
}

/**
 * 공지 목록 조회 응답 DTO
 * - page : 요청한 페이지
 * - size : 페이지 내 컨텐츠 개수
 * - total : 총 컨텐츠 개수
 * - items : 공지 배열
 */
export interface NoticeListResponse {
  status: number;
  message: string;
  data: {
    page: number;
    size: number;
    total: number;
    items: NoticeItem[];
  };
}

/**
 * 공지 상세 조회 응답 DTO
 * - noticeId : 공지 id
 * - title : 제목
 * - smrText : 요약문
 * - contentText : 본문 텍스트
 * - noticeCreatedAt : 생성 일시
 * - updatedAt : 수정 일시
 * - ctgId : 카테고리 id
 * - ctgNm : 카테고리명
 * - srcUrl : 원문 URL
 * - attchCnt : 첨부파일 수
 * - attchList : 첨부파일 리스트
 */
export interface NoticeDetailResponse {
  status: number;
  message: string;
  data: {
    noticeId: number;
    ctgId: number;
    ctgNm: string;
    title: string;
    smryText: string | null;
    contentMd: string | null;
    noticeCreatedAt: string;
    noticeUpdatedAt: string | null;
    srcUrl: string;
    attchCnt: number;
    attchList: Attachment[] | null;
  };
}
