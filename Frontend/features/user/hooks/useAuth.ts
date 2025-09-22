import { loginPin, signup } from '../api/auth.api';
import type { PinLoginRequest, SignupRequest } from '../types/auth.request.dto';
import { useAuthStore } from '@/features/shared/store/authStore';

/**
 * PIN 로그인 처리
 * - 성공 시 zustand에 토큰 + 유저정보 저장
 */
export async function handleLogin(body: PinLoginRequest, accessToken?: string) {
  try {
    const res = await loginPin(body, accessToken);

    if (res.status === 200 && res.data.accessToken) {
      useAuthStore.getState().setAuth(
        res.data.accessToken,
        res.data.refreshToken!,
        res.data.expiredIn!,
        res.data.user!
      );
    }

    return res;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

/**
 * 회원가입 처리
 * - 성공 시 zustand에 토큰 + 유저정보 저장
 */
export async function handleSignup(body: SignupRequest) {
  try {
    const res = await signup(body);

    if (res.status === 200) {
      useAuthStore.getState().setAuth(
        res.data.accessToken,
        res.data.refreshToken,
        res.data.expiredIn,
        res.data.user
      );
    }

    return res;
  } catch (error) {
    console.error('Signup error:', error);
    throw error;
  }
}
