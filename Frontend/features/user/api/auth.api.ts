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
import type { ResetPinRequest } from '@/features/user/types/resetPin.request.dto';
import type { ResetPinResponse } from '@/features/user/types/resetPin.response.dto';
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

  const res: AxiosResponse<PinLoginResponse> = await axiosInstance.post('/api/user/login', body, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });

  const resData = res.data.data ?? {};

  // ✅ 신규 로그인 (토큰 내려옴)
  if (resData.accessToken && resData.refreshToken && typeof resData.expiredIn === 'number') {
    await setAuth(
      resData.accessToken,
      resData.refreshToken,
      resData.expiredIn,
      resData.user ?? user,
    );
  }

  return res.data;
}

/**
 * ===============================
 *  회원가입 API
 * ===============================
 */
export async function signup(reqBody: SignupRequest): Promise<SignupResponse['data']> {
  const res: AxiosResponse<SignupResponse> = await publicAxios.post('/api/user/signup', reqBody);

  if (!res.data || !res.data.data || !res.data.data.accessToken) {
    const message = res.data?.message || '회원가입 실패';
    // 상태코드 별 메시지 보완 (409 등)
    const status = (res as any).status as number | undefined;
    if (status === 409) {
      throw new Error('이미 사용 중인 이메일입니다.');
    }
    throw new Error(message);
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
    // 서버 오류여도 클라이언트는 무조건 초기화
    await clearAuth();
    queryClient.removeQueries();
    throw err;
  }
}

/**
 * ===============================
 *  PIN 재설정 API
 * ===============================
 */
export async function resetPin(reqBody: ResetPinRequest): Promise<ResetPinResponse['data']> {
  const res: AxiosResponse<ResetPinResponse> = await axiosInstance.post(
    '/api/user/pin/reset',
    reqBody,
  );

  if (!res.data || !res.data.data || !res.data.data.accessToken) {
    const message = res.data?.message || 'PIN 재설정 실패';
    throw new Error(message);
  }

  return res.data.data;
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
