import { useMutation } from '@tanstack/react-query';

import { useAuthStore } from '@/features/shared/store/authStore';
import { signup } from '@/features/user/api/auth.api';

/**
 * 회원가입 훅
 * - 회원가입 API 호출 후, 성공 시 자동 로그인 처리까지 수행
 * - React Query의 useMutation을 활용하여 비동기 POST 요청 관리
 */
export function useSignup() {
  // Zustand의 setAuth 가져오기 (토큰 + 유저 상태 저장 메서드)
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    // 실행할 API 함수 (회원가입 요청)
    mutationFn: signup,

    /**
     * 회원가입 성공 시 실행
     * - 서버 응답에서 accessToken, refreshToken, expiredIn, user 추출
     * - Zustand 상태에 저장하여 전역 인증 상태 갱신
     */
    onSuccess: async (res) => {
      await setAuth(res.accessToken, res.refreshToken, res.expiredIn, res.user);
      console.log('회원가입 성공, 상태 저장 완료');
    },

    /**
     * 회원가입 실패 시 실행
     * - 에러 로그 출력 (추후 UI 알림창 연동 가능)
     */
    onError: (err) => {
      console.error('회원가입 실패:', err);
    },
  });
}
