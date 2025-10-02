/**
 * React Query에서 사용하는 쿼리 키 상수 (NOTICE 전용)
 *
 * - 구조: ['NOTICE', ...세부 키]
 */
export const NOTICE_QUERY_KEYS = {
  ROOT: ['NOTICE'] as const,

  SEARCH: ['NOTICE', 'SEARCH'] as const, // 공지 검색 조회
  LIST: ['NOTICE', 'LIST'] as const, // 공지 전체 목록 조회

  DETAIL: (noticeId: number) => ['NOTICE', 'DETAIL', noticeId] as const, // 단일 공지 상세 조회

  CREATE: ['NOTICE', 'CREATE'] as const, // 공지 생성
  UPDATE: (noticeId: number) => ['NOTICE', 'UPDATE', noticeId] as const, // 공지 수정
  DELETE: (noticeId: number) => ['NOTICE', 'DELETE', noticeId] as const, // 공지 삭제
};
