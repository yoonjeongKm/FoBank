import type { AxiosResponse } from 'axios';

import axiosInstance from '@/features/shared/api/axiosInstance'; // 공통 axios 인스턴스 (요청/응답 인터셉터 포함)
import queryClient from '@/features/shared/providers/QueryProvider'; // React Query 클라이언트
import { useAuthStore } from '@/features/shared/store/authStore'; // 전역 인증 상태 관리 (Zustand)
import type { PinLoginRequest } from '@/features/user/types/auth.request.dto';
import type { PinLoginResponse } from '@/features/user/types/auth.response.dto';
import type { SignupRequest } from '@/features/user/types/signup.request.dto'; // 요청 DTO
import type { SignupResponse } from '@/features/user/types/signup.response.dto'; // 응답 DTO

// ===============================
//  PIN 로그인 API
// ===============================
export async function loginPin(body: PinLoginRequest, accessToken?: string) {
  const res: AxiosResponse<PinLoginResponse> = await axiosInstance.post('/api/user/login', body, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });

  const resData = res.data.data;

  // 응답에 토큰이 있을 때만 Zustand 업데이트
  if (resData?.accessToken && resData?.refreshToken && typeof resData?.expiredIn === 'number') {
    await useAuthStore
      .getState()
      .setAuth(resData.accessToken, resData.refreshToken, resData.expiredIn, resData.user ?? null);
  }

  return res.data;
}

// ===============================
//  회원가입 API
// ===============================
export async function signup(reqBody: SignupRequest): Promise<SignupResponse['data']> {
  const res: AxiosResponse<SignupResponse> = await axiosInstance.post('/api/user/signup', reqBody);
  return res.data.data; //
}

// ===============================
// 로그아웃 API
// ===============================
export async function logout() {
  const { clearAuth } = useAuthStore.getState();

  try {
    const res = await axiosInstance.post('/api/user/logout'); // 헤더는 인터셉터가 자동 처리
    await clearAuth();
    queryClient.removeQueries();
    return res.data;
  } catch (err) {
    console.warn('서버 로그아웃 실패, 클라이언트만 초기화:', err);
    await clearAuth();
    queryClient.removeQueries();
    throw err;
  }
}
