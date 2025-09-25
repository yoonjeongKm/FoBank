import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { router } from 'expo-router';

import { useAuthStore } from '@/features/shared/store/authStore';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://j13a607.p.ssafy.io';

// ===============================
// 토큰 유틸 (AsyncStorage 기반)
// ===============================
async function getAccessToken(): Promise<string | null> {
  return AsyncStorage.getItem('accessToken');
}
async function getRefreshToken(): Promise<string | null> {
  return AsyncStorage.getItem('refreshToken');
}

// ===============================
// JWT 만료 여부 검사
// ===============================
interface DecodedToken {
  exp: number;
  iat: number;
  [key: string]: any;
}

function isTokenExpired(token: string, label: string = 'Token'): boolean {
  try {
    const decoded: DecodedToken = jwtDecode(token);
    const now = Math.floor(Date.now() / 1000); // 초 단위

    console.log(`🔍 ${label} 만료 확인:`, {
      exp: decoded.exp,
      expDate: new Date(decoded.exp * 1000).toISOString(),
      now,
      nowDate: new Date(now * 1000).toISOString(),
      expired: decoded.exp < now,
    });

    return decoded.exp < now;
  } catch (e) {
    console.error(`❌ ${label} decode 실패:`, e);
    return true; // 파싱 실패 → 만료 취급
  }
}

// ===============================
// 강제 로그아웃 처리
// ===============================
async function forceLogout() {
  await useAuthStore.getState().clearAuth();
  router.replace('/user/PhoneAuthPage'); // 로그인 페이지로 이동
}

// ===============================
// 인증 필요한 axios 인스턴스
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
    let token = await getAccessToken();

    // 1. 토큰이 있고, 만료됐다면 → refresh 먼저
    if (token && isTokenExpired(token, 'AccessToken')) {
      console.log('🔄 AccessToken 만료 → refresh 진행');
      const refreshToken = await getRefreshToken();

      if (refreshToken) {
        if (isTokenExpired(refreshToken, 'RefreshToken')) {
          console.warn('⏰ RefreshToken도 만료 → 강제 로그아웃');
          await forceLogout();
          return config;
        }

        try {
          const { data } = await axios.post(
            `${API_BASE_URL}/api/user/refresh`,
            {},
            { headers: { Authorization: `Bearer ${refreshToken}` } },
          );

          const {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            expiredIn,
            user,
          } = data.data;

          await useAuthStore.getState().setAuth(newAccessToken, newRefreshToken, expiredIn, user);

          token = newAccessToken;
        } catch (e) {
          console.error('❌ 요청 인터셉터 refresh 실패:', e);
          await forceLogout();
        }
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ===============================
// 응답 인터셉터 → 401 마지막 방어
// ===============================
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await getRefreshToken();
        if (!refreshToken) {
          console.warn('refreshToken 없음 → 로그아웃 상태');
          await forceLogout();
          return Promise.reject(error);
        }

        if (isTokenExpired(refreshToken, 'RefreshToken')) {
          console.warn('⏰ RefreshToken 만료 → 강제 로그아웃');
          await forceLogout();
          return Promise.reject(error);
        }

        const { data } = await axios.post(
          `${API_BASE_URL}/api/user/refresh`,
          {},
          { headers: { Authorization: `Bearer ${refreshToken}` } },
        );

        const {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
          expiredIn,
          user,
        } = data.data;

        await useAuthStore.getState().setAuth(newAccessToken, newRefreshToken, expiredIn, user);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        console.error('❌ 응답 인터셉터 refresh 실패:', refreshError);
        await forceLogout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
