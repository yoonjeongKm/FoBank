import type { AxiosResponse } from 'axios';
import axios, { isAxiosError } from 'axios';
import axiosInstance from '@/features/shared/api/axiosInstance';
import queryClient from '@/features/shared/providers/QueryProvider';
import { useAuthStore } from '@/features/shared/store/authStore';

import type { PinLoginRequest } from '@/features/user/types/auth.request.dto';
import type { PinLoginResponse } from '@/features/user/types/auth.response.dto';
import type { SignupRequest } from '@/features/user/types/signup.request.dto';
import type { SignupResponse } from '@/features/user/types/signup.response.dto';
import type { EmailCheckResponse } from '@/features/user/types/email.response.dto';
import publicAxios from '@/features/shared/api/publicAxios';

/**
 * ===============================
 *  PIN 로그인 API
 * ===============================
 * - accessToken이 있으면 { pinCode }만 전송
 * - accessToken이 없으면 { pinCode, tempKey } 전송
 */
export async function loginPin(pinCode: string): Promise<PinLoginResponse> {
  const { accessToken, refreshToken, tempKey, user, setAuth } = useAuthStore.getState();

  // 요청 바디
  const body: PinLoginRequest = accessToken
    ? { pinCode } // 🔑 토큰 있으면 tempKey 불필요
    : { pinCode, tempKey: tempKey ?? undefined };

  console.log('📤 loginPin 최종 요청 body:', body);

  const res: AxiosResponse<PinLoginResponse> = await axiosInstance.post('/api/user/login', body, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });

  console.log('📥 loginPin 응답 data:', res.data);

  const resData = res.data.data ?? {};

  // ✅ 신규 로그인 (토큰 내려옴)
  if (resData.accessToken && resData.refreshToken && typeof resData.expiredIn === 'number') {
    await setAuth(
      resData.accessToken,
      resData.refreshToken,
      resData.expiredIn,
      resData.user ?? user,
    );
  } else {
    // ✅ 기존 세션 유지 (서버가 토큰/유저 안 줌 → 클라이언트 상태 그대로 보존)
    if (accessToken && user) {
      await setAuth(accessToken, refreshToken ?? '', 3600, user);
      console.log('✅ 기존 세션 유지: Zustand 상태 그대로 보존');
    }
  }

  return res.data;
}

/**
 * ===============================
 *  회원가입 API
 * ===============================
 */
export async function signup(reqBody: SignupRequest): Promise<SignupResponse['data']> {
  console.log('📤 회원가입 요청 바디:', reqBody);

  const res: AxiosResponse<SignupResponse> = await publicAxios.post('/api/user/signup', reqBody);

  console.log('📥 회원가입 응답:', res.data);

  if (!res.data || !res.data.data || !res.data.data.accessToken) {
    throw new Error(res.data?.message || '회원가입 실패');
  }

  return res.data.data;
}

/**
 * ===============================
 *  로그아웃 API
 * ===============================
 */
export async function logout() {
  const { clearAuth } = useAuthStore.getState();

  try {
    const res = await axiosInstance.post('/api/user/logout');
    await clearAuth();
    queryClient.removeQueries();
    return res.data;
  } catch (err) {
    if (isAxiosError(err)) {
      console.warn('⚠️ 서버 로그아웃 실패:', err.response?.data || err.message);
    } else {
      console.warn('⚠️ 알 수 없는 로그아웃 오류:', err);
    }
    // ✅ 서버 오류여도 클라이언트는 무조건 초기화
    await clearAuth();
    queryClient.removeQueries();
    throw err;
  }
}

/**
 * ===============================
 *  이메일 중복 검사 API
 * ===============================
 */
export async function checkEmailAvailable(email: string): Promise<EmailCheckResponse> {
  const { data } = await publicAxios.get('/api/user/email', { params: { email } });
  return data.data;
}
