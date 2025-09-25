import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PinDisplay } from '@/features/shared/components/layout/PinDisplay';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import { useAuthStore } from '@/features/shared/store/authStore';
import { Keypad } from '@/features/shared/components/layout/KeyPad';
import { useSignup } from '@/features/user/hooks/useAuth';
import { loginPin } from '@/features/user/api/auth.api';

export default function VerificationScreen() {
  const [step, setStep] = useState<1 | 2>(1);
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const LENGTH = 6;

  // Zustand 상태
  const tempKey = useAuthStore((s) => s.tempKey);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setAuth = useAuthStore((s) => s.setAuth);
  const setUserField = useSignupStore((s) => s.setUserField);
  const buildSignupRequest = useSignupStore((s) => s.buildSignupRequest);

  // 회원가입 mutation 훅
  const { mutate: signup, isPending } = useSignup();

  // ✅ 쿼리 파라미터 읽기
  const params = useLocalSearchParams<{ mode?: string }>();

  // ✅ 현재 모드 결정 (쿼리 파라미터 > accessToken 여부)
  const mode: 'signup' | 'login' =
    params.mode === 'login'
      ? 'login'
      : params.mode === 'signup'
        ? 'signup'
        : accessToken
          ? 'login'
          : 'signup';

  // 숫자 버튼 입력
  const onNumberPress = useCallback((d: string) => {
    setPin((prev) => (prev.length < LENGTH ? prev + d : prev));
  }, []);

  // 백스페이스
  const onBackspace = useCallback(() => {
    setPin((prev) => prev.slice(0, -1));
  }, []);

  // 회원가입 실행
  const handleSignup = useCallback(
    (pinCode: string) => {
      if (!tempKey) {
        Alert.alert('오류', 'tempKey 없음 → 인증 과정 필요');
        return;
      }
      setUserField('pinCode', pinCode);

      const request = buildSignupRequest();
      const finalRequest = { ...request, tempKey };

      console.log('📤 회원가입 요청 DTO:', finalRequest);

      signup(finalRequest, {
        onSuccess: () => {
          console.log('🎉 회원가입 & 자동 로그인 성공');
          router.replace('/');
        },
        onError: (err) => {
          console.error('❌ 회원가입 실패:', err);
          Alert.alert('회원가입 실패', '회원가입 중 문제가 발생했습니다.');
          setStep(1);
          setFirstPin('');
          setPin('');
        },
      });
    },
    [tempKey, signup, setUserField, buildSignupRequest],
  );

  // 로그인 실행
  const handleLogin = useCallback(
    async (pinCode: string) => {
      try {
        const res = await loginPin(pinCode);
        console.log('📥 로그인 응답:', res);

        if (res.status === 200) {
          if (
            res.data.accessToken &&
            res.data.refreshToken &&
            res.data.user &&
            typeof res.data.expiredIn === 'number' // ✅ 타입 가드
          ) {
            // 신규 로그인 → 토큰 저장
            await setAuth(
              res.data.accessToken,
              res.data.refreshToken,
              res.data.expiredIn,
              res.data.user,
            );
            console.log('✅ 새로운 토큰 저장 완료');
          } else {
            // 기존 세션 → 토큰 없음
            console.log('✅ 기존 세션 유지 (토큰 없음)');
          }

          router.replace('/');
        } else {
          Alert.alert('로그인 실패', res.message || 'PIN 코드가 올바르지 않습니다.');
          setPin('');
        }
      } catch (err: any) {
        console.error('❌ 로그인 실패:', err);
        Alert.alert('로그인 실패', err.message || '다시 시도해주세요.');
        setPin('');
      }
    },
    [setAuth],
  );

  // PIN 입력 완료 시
  useEffect(() => {
    console.log('현재 모드:', mode, '입력된 pin:', pin);

    if (pin.length === LENGTH) {
      if (mode === 'signup') {
        if (step === 1) {
          setFirstPin(pin);
          setPin('');
          setStep(2);
          setError(null);
        } else {
          if (pin === firstPin) {
            handleSignup(pin);
          } else {
            setError('PIN does not match. Try again.');
            setFirstPin('');
            setPin('');
            setStep(1);
          }
        }
      } else {
        handleLogin(pin);
      }
    }
  }, [pin, step, firstPin, handleSignup, handleLogin, mode]);

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      <View className="flex-1 items-center justify-center">
        <PinDisplay
          title={
            mode === 'signup'
              ? step === 1
                ? 'Set your PIN'
                : 'Confirm your PIN'
              : 'Enter your PIN'
          }
          value={pin}
        />
        {error && <Text className="mt-4 text-errorColor">{error}</Text>}
      </View>

      <Keypad
        onNumberPress={onNumberPress}
        onBackspace={onBackspace}
        disabled={pin.length >= LENGTH || isPending}
        className="shadow-[0px_-4px_16px_rgba(0,0,0,0.06)]"
      />
    </SafeAreaView>
  );
}
