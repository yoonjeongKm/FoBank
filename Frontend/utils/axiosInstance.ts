import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

// 백엔드 API base URL (환경변수로 관리 권장)
const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터: accessToken 자동 첨부
axiosInstance.interceptors.request.use(
  (config) => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 응답 인터셉터: 401 → 토큰 재발급 처리
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const { refreshToken, clearAuth, setAuth } = useAuthStore.getState();

    // accessToken 만료 (401) + refreshToken 존재 + 재시도 안 한 경우
    if (
      error.response?.status === 401 &&
      refreshToken &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        // refresh API 호출 (백엔드에 /api/user/refresh 같은 엔드포인트 필요)
        const { data } = await axios.post(`${axiosInstance.defaults.baseURL}/user/refresh`, {
          refreshToken,
        });

        // 새 토큰 store에 업데이트
        setAuth(data.accessToken, data.refreshToken, data.expiredIn, data.user);

        // 실패했던 요청 다시 실행
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return axiosInstance(originalRequest);
      } catch (err) {
        clearAuth(); // refresh 실패 → 강제 로그아웃
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
