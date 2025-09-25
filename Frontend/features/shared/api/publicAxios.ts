import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://j13a607.p.ssafy.io';

/**
 * 인증 불필요한 공개 API용 axios 인스턴스
 * - Authorization 헤더 붙지 않음
 * - refresh 로직도 없음
 */
const publicAxios = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  // 여기서 409 같은 것도 catch 로 안빠지고 then으로 오게끔 허용
  validateStatus: (status) => status < 500,
});

export default publicAxios;
