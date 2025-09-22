// src/api/axiosInstance.ts
import axios, { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/features/shared/store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ===============================
// 토큰 유틸 (AsyncStorage 기반)
// ===============================
async function getAccessToken(): Promise<string | null> {
  return await AsyncStorage.getItem('accessToken');
}
async function setAccessToken(token: string): Promise<void> {
  await AsyncStorage.setItem('accessToken', token);
}
async function getRefreshToken(): Promise<string | null> {
  return await AsyncStorage.getItem('refreshToken');
}
async function setRefreshToken(token: string): Promise<void> {
  await AsyncStorage.setItem('refreshToken', token);
}

// ===============================
// axios 기본 인스턴스 생성
// ===============================
const axiosInstance = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://j13a607.p.ssafy.io',
  headers: { 'Content-Type': 'application/json' },
});

// ===============================
// 🚀 요청 인터셉터
// ===============================
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getAccessToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// ===============================
// 🚨 응답 인터셉터
// ===============================
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await getRefreshToken();
        if (!refreshToken) throw new Error('No refresh token available');

        const res = await axios.post(
          `${axiosInstance.defaults.baseURL}/user/refresh`,
          {},
          { headers: { Authorization: `Bearer ${refreshToken}` } },
        );

        // 백엔드 응답 구조가 ApiResponseDTO라면 data.data 안에 토큰 있음
        const newAccessToken: string = res.data.data.accessToken;
        const newRefreshToken: string = res.data.data.refreshToken;
        const expiredIn: number = res.data.data.expiredIn;

        // 상태 업데이트 (스토어 + AsyncStorage 동기화)
        const user = useAuthStore.getState().user;
        useAuthStore.getState().setAuth(newAccessToken, newRefreshToken, expiredIn, user!);

        await setAccessToken(newAccessToken);
        await setRefreshToken(newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        console.error('토큰 재발급 실패:', refreshError);

        // 스토어 초기화 후 로그인 화면으로 이동 필요
        useAuthStore.getState().clearAuth();
        // RN에서는 navigation.reset() 등으로 이동
        // 예: navigation.reset({ index: 0, routes: [{ name: 'Login' }] });

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
