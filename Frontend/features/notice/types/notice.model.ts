/**
 * 공지글 객체
 * - noticeId : 공지 ID
 * - title : 제목
 * - noticeCreated : 생성일시
 * - ctgId : 카테고리 id
 * - ctgNm : 카테고리 명
 */
export interface NoticeItem {
  noticeId: number;
  title: string;
  noticeCreatedAt: string;
  smryTxt: string;
  ctgId: number;
  ctgNm: string;
}

/**
 * 첨부파일 객체
 * - attchId : 첨부 파일 id
 * - fileNm : 파일명
 * - url : 다운로드 url
 * - fileExt : 확장자
 * - fileSizeBytes : 파일 크기
 */
export interface Attachment {
  attchId: number;
  fileNm: string;
  url: string;
  fileExt: string | null;
  fileSizeBytes: number | null;
}
