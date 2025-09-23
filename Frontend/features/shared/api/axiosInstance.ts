// src/api/axiosInstance.ts
import axios, { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/features/shared/store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ===============================
// API Base URL (공용 상수)
// ===============================
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://j13a607.p.ssafy.io';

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
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ===============================
// 요청 인터셉터
// ===============================
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await getAccessToken();
    console.log('🟡 axios 요청 헤더 Authorization:', token ? `Bearer ${token}` : '없음');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// ===============================
// 응답 인터셉터
// ===============================
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // 401 에러 + 아직 재시도 안했을 때만 동작
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await getRefreshToken();
        if (!refreshToken) {
          console.warn('refreshToken 없음: 이미 로그아웃 상태일 수 있습니다.');
          return Promise.reject(error); // 바로 reject (재발급 시도 X)
        }

        const res = await axios.post(
          `${axiosInstance.defaults.baseURL}/api/user/refresh`,
          {},
          { headers: { Authorization: `Bearer ${refreshToken}` } },
        );

        // 응답에서 새로운 토큰 꺼내기
        const newAccessToken: string = res.data.data.accessToken;
        const newRefreshToken: string = res.data.data.refreshToken;
        const expiredIn: number = res.data.data.expiredIn;

        // Zustand + AsyncStorage 갱신
        const user = useAuthStore.getState().user;
        useAuthStore.getState().setAuth(newAccessToken, newRefreshToken, expiredIn, user);

        await setAccessToken(newAccessToken);
        await setRefreshToken(newRefreshToken);

        // 원래 요청 다시 실행
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        console.error('토큰 재발급 실패:', refreshError);

        // 상태 초기화
        useAuthStore.getState().clearAuth();

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
