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

    // 로그 과다 및 민감정보 노출 방지: 필요시 디버그에서만 사용
    // console.debug(`🔍 ${label} 만료 확인`, { exp: decoded.exp, now, expired: decoded.exp < now });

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
  // pending 중인 refresh 취소
  refreshPromise = null;

  // AsyncStorage에서 토큰 제거 (로그아웃 상태 확실히 설정)
  await AsyncStorage.removeItem('accessToken');
  await AsyncStorage.removeItem('refreshToken');

  await useAuthStore.getState().clearAuth();
  router.replace('/common/SplashPage'); // 스플래시 화면을 거쳐 자연스럽게 전환
}

// ===============================
// 토큰 리프레시 단일 비행(single-flight)
// ===============================
type RefreshResult = {
  accessToken: string;
  refreshToken: string;
  expiredIn: number;
  user: any;
};

let refreshPromise: Promise<RefreshResult> | null = null;

async function performRefresh(): Promise<RefreshResult> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) {
    // 로그아웃 상태거나 초기 상태 - forceLogout 호출하지 않고 명확히 실패
    throw new Error('LOGGED_OUT');
  }
  if (isTokenExpired(refreshToken, 'RefreshToken')) {
    throw new Error('Refresh token expired');
  }

  const { data } = await axios.post(
    `${API_BASE_URL}/api/user/refresh`,
    {},
    { headers: { Authorization: `Bearer ${refreshToken}` } },
  );

  const { accessToken, refreshToken: newRefreshToken, expiredIn, user } = data.data;
  await useAuthStore.getState().setAuth(accessToken, newRefreshToken, expiredIn, user);
  return { accessToken, refreshToken: newRefreshToken, expiredIn, user };
}

async function getOrCreateRefresh(): Promise<RefreshResult> {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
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

    // 1) AccessToken 존재 + 만료된 경우 → 단일 refresh 수행 후 Authorization 셋업
    if (token && isTokenExpired(token, 'AccessToken')) {
      try {
        const refreshed = await getOrCreateRefresh();
        token = refreshed.accessToken;
      } catch (e) {
        console.error('❌ 요청 인터셉터 refresh 실패:', e);
        await forceLogout();
        return Promise.reject(e);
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

    // 계정 잠김 처리 (403 Forbidden)
    if (error.response?.status === 403) {
      const errorMessage = error.response?.data?.message;
      if (errorMessage && errorMessage.includes('계정이 잠김') || errorMessage.includes('locked')) {
        console.log('🔒 계정 잠김 감지 → AsyncStorage 저장');
        await AsyncStorage.setItem('accountLocked', 'true');
        await forceLogout(); // 현재 세션 종료
        return Promise.reject(error);
      }
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // 1. 로그아웃 상태인지 먼저 확인 (토큰이 없는 경우)
      const accessToken = await getAccessToken();
      const refreshToken = await getRefreshToken();
      const isLoggedOut = !accessToken || !refreshToken;

      if (isLoggedOut) {
        console.debug('💡 로그아웃 상태에서 401 발생, 요청 중단');
        return Promise.reject(error);
      }

      try {
        const { accessToken: newAccessToken } = await getOrCreateRefresh();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError: any) {
        // 로그아웃 상태에서 발생한 401은 조용히 처리
        if (refreshError.message === 'LOGGED_OUT') {
          console.debug('💡 로그아웃 상태에서 401 발생, 요청 중단');
          return Promise.reject(error);
        }
        console.error('❌ 응답 인터셉터 refresh 실패:', refreshError);
        await forceLogout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
