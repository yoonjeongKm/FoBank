import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';

import { useAuthStore } from '@/features/shared/store/authStore';
import { resetPin, signup } from '@/features/user/api/auth.api';
import type { ResetPinRequest } from '@/features/user/types/resetPin.request.dto';
import type { ResetPinResponse } from '@/features/user/types/resetPin.response.dto';
import type { SignupResponse } from '@/features/user/types/signup.response.dto';

/**
 * 회원가입 훅
 * - 회원가입 API 호출 후, 성공 시 자동 로그인 처리 + 홈 이동
 * - React Query의 useMutation을 활용하여 비동기 POST 요청 관리
 */
export function useSignup() {
  // Zustand의 setAuth 가져오기 (토큰 + 유저 상태 저장 메서드)
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation<SignupResponse['data'], Error, Parameters<typeof signup>[0]>({
    // 실행할 API 함수 (회원가입 요청)
    mutationFn: signup,

    /**
     * 회원가입 성공 시 실행
     * - 서버 응답에서 accessToken, refreshToken, expiredIn, user 추출
     * - Zustand 상태에 저장하여 전역 인증 상태 갱신
     * - 리다이렉트는 호출하는 컴포넌트에서 처리
     */
    onSuccess: (res) => {
      if (!res.accessToken || !res.refreshToken || !res.user) {
        return;
      }

      // Zustand 전역 상태 갱신
      setAuth(res.accessToken, res.refreshToken, res.expiredIn, res.user);

      // 리다이렉트는 호출하는 컴포넌트에서 처리 (자동 홈 이동 제거)
    },

    onError: (err: any) => {
      console.error('회원가입 실패:', err);
    },
  });
}

/**
 * PIN 재설정 훅
 * - PIN 재설정 API 호출 후, 성공 시 자동 로그인 처리
 * - 비밀번호를 5번 이상 틀려서 잠긴 경우 또는 PIN 변경 시 사용
 */
export function useResetPin() {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation<ResetPinResponse['data'], Error, ResetPinRequest>({
    mutationFn: resetPin,

    onSuccess: (res) => {
      if (!res.accessToken || !res.refreshToken || !res.user) {
        return;
      }

      // Zustand 전역 상태 갱신 (자동 로그인 처리)
      setAuth(res.accessToken, res.refreshToken, res.expiredIn, res.user);
    },

    onError: (err: any) => {
      console.error('PIN 재설정 실패:', err);
    },
  });
}
