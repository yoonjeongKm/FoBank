// 공지글 객체
export interface NoticeItem {
  noticeId: number; // 공지 id
  title: string; // 제목
  createdAt: string; // 생성 일시 (ISO 8601 문자열)
  ctgId: number; // 카테고리 id
  ctgNm: string; // 카테고리명
}

// 첨부파일 받아주는 객체
export interface NoticeAttachment {
  attchId: number; // 첨부 id
  fileNm: string; // 파일명
  url: string; // 파일 URL
  fileExt: string | null; // 파일 확장자
  fileSizeBytes: number | null; // 파일 크기 (bytes)
}
// 상세 공지 객체
export interface NoticeDetailItem {
  noticeId: number; // 공지 id
  title: string; // 제목
  smryText: string | null; // 요약 텍스트
  contentText: string | null; // 본문 내용
  noticeCreatedAt: string; // 생성 일시
  updatedAt: string | null; // 수정 일시
  ctgId: number; // 카테고리 id
  ctgNm: string; // 카테고리명
  srcUrl: string; // 출처 URL (선택)
  attchCnt: number; // 첨부파일 개수
  attchList: NoticeAttachment[] | null; // 첨부파일 목록
}
