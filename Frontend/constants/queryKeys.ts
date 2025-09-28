/**
 * React Query에서 사용하는 쿼리 키 상수
 *
 * 이 객체는 서버 상태 관리에서 캐시 키로 사용됩니다:
 * - AUTH: 인증 관련 쿼리 그룹
 * - GET_ME: 현재 사용자 정보 조회
 * - POST: 게시글 관련 쿼리 그룹
 * - GET_POSTS: 게시글 목록 조회
 * - GET_POST: 개별 게시글 조회
 *
 * 왜 이렇게 작성했는가:
 * - 중앙 집중식 쿼리 키 관리로 일관성 유지
 * - 쿼리 키 변경 시 한 곳에서만 수정하면 됨
 * - 타입 안전성 보장
 * - 캐시 무효화 시 정확한 키 사용 가능
 */

const queryKeys = {
  AUTH: 'auth', // 인증 관련 쿼리 그룹
  GET_ME: 'getMe', // 현재 사용자 정보 조회
  POST: 'post', // 게시글 관련 쿼리 그룹
  GET_POSTS: 'getPosts', // 게시글 목록 조회
  GET_POST: 'getPost', // 개별 게시글 조회
};

export { queryKeys };
