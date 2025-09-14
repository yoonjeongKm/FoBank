/**
 * React Query에서 사용하는 쿼리 키 상수 (notice 전용)
 *
 * - NOTICE: 공지 관련 최상위 그룹
 * - SEARCH: 공지 검색 조회
 * - GET_LIST: 공지 전체 목록 조회
 * - GET_DETAIL: 단일 공지 상세 조회
 * - CREATE: 공지 생성
 * - UPDATE: 공지 수정
 * - DELETE: 공지 삭제
 */
const noticeQueryKeys = {
  // ...다른 도메인 키들 (auth, post 등)

  NOTICE: 'notice', // 공지 그룹 키
  NOTICE_SEARCH: 'noticeSearch', // 공지 검색 조회
  NOTICE_GET_LIST: 'noticeGetList', // 공지 전체 목록 조회
  NOTICE_GET_DETAIL: 'noticeGetDetail', // 공지 상세 조회
  NOTICE_CREATE: 'noticeCreate', // 공지 생성
  NOTICE_UPDATE: 'noticeUpdate', // 공지 수정
  NOTICE_DELETE: 'noticeDelete', // 공지 삭제
};

export { noticeQueryKeys };
