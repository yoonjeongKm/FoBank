import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import { useAuthStore } from '@/features/shared/store/authStore';
import { signup } from '@/features/user/api/auth.api';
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
     * - 홈 화면으로 이동
     */
    onSuccess: (res) => {
      console.log('📥 회원가입 응답 데이터:', res);

      if (!res.accessToken || !res.refreshToken || !res.user) {
        console.warn('⚠️ 회원가입 성공 응답에 토큰/유저 정보 없음');
        return;
      }

      // Zustand 전역 상태 갱신
      setAuth(res.accessToken, res.refreshToken, res.expiredIn, res.user);

      console.log('🎉 회원가입 성공, 상태 저장 완료');

      // ✅ 홈 화면으로 이동
      router.replace('/');

      // ✅ 알림 표시
      Alert.alert('회원가입 완료', '정상적으로 회원가입이 완료되었습니다.');
    },

    /**
     * 회원가입 실패 시 실행
     * - 에러 로그 출력 + 사용자 알림
     */
    onError: (err) => {
      console.error('❌ 회원가입 실패:', err);
      Alert.alert('회원가입 실패', err.message || '회원가입 중 문제가 발생했습니다.');
    },
  });
}
