import React from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/features/shared/components/ui/button/Button';

import { useSignupStore } from '@/features/user/store/useSignupStore';
import { signup } from '@/features/user/api/auth.api';
import { router } from 'expo-router'; // 실제 회원가입 API

export default function SignupFinalPage() {
  const handleSignup = async () => {
    try {
      // Zustand에 저장된 데이터 → 최종 요청 DTO 생성
      const reqBody = useSignupStore.getState().buildSignupRequest();

      console.log('📦 최종 회원가입 요청 DTO:', reqBody);

      // API 호출
      const res = await signup(reqBody);
      console.log('✅ 회원가입 성공:', res);

      // TODO: 성공 후 라우팅 (예: 로그인 화면 또는 홈 화면 이동)
      router.push('/');
    } catch (err) {
      console.error('❌ 회원가입 실패:', err);
    }
  };

  return (
    <View className="flex-1 items-center justify-center px-6">
      <Text className="mb-6 text-center body-md-medium">모든 단계가 완료되었습니다 🎉</Text>
      <Button fullWidth variant="primary" size="lg" onPress={handleSignup}>
        <Text className="text-white body-md-bold">회원가입 완료</Text>
      </Button>
    </View>
  );
}
