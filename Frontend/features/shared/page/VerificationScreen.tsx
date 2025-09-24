// src/features/user/page/VerificationScreen.tsx
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PinDisplay } from '@/features/shared/components/layout/PinDisplay';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import { useAuthStore } from '@/features/shared/store/authStore';
import { Keypad } from '@/features/shared/components/layout/KeyPad';
import { useSignup } from '@/features/user/hooks/useAuth';

export default function VerificationScreen() {
  const [step, setStep] = useState<1 | 2>(1); // 1차 입력 / 2차 확인
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const LENGTH = 6;

  // Zustand 상태
  const user = useSignupStore((s) => s.user);
  const agreements = useSignupStore((s) => s.agreements);
  const tempKey = useAuthStore((s) => s.tempKey);
  const setUserField = useSignupStore((s) => s.setUserField);

  // 회원가입 mutation 훅
  const { mutate: signup, isPending } = useSignup();

  // 숫자 버튼 입력
  const onNumberPress = useCallback((d: string) => {
    setPin((prev) => (prev.length < LENGTH ? prev + d : prev));
  }, []);

  // 백스페이스
  const onBackspace = useCallback(() => {
    setPin((prev) => prev.slice(0, -1));
  }, []);

  // 회원가입 실행 함수
  const handleSignup = useCallback(
    (pinCode: string) => {
      if (!tempKey) {
        Alert.alert('오류', 'tempKey 없음 → 인증 과정 필요');
        return;
      }

      // ✅ pinCode를 store.user에 먼저 세팅
      setUserField('pinCode', pinCode);

      signup(
        {
          tempKey,
          // ⚡ 필수값 undefined 방지 → 기본값 보정
          email: user.email ?? '',
          firstNm: user.firstNm ?? '',
          lastNm: user.lastNm ?? '',
          arcNo: user.arcNo ?? '',
          arcIssueDate: user.arcIssueDate ?? '',
          preferredLang: user.preferredLang ?? 'ko-KR',

          // 선택값은 그대로 전달
          phoneNo: user.phoneNo,
          middleNm: user.middleNm,
          nationality: user.nationality,
          arcSerialNo: user.arcSerialNo,
          arcGender: user.arcGender,
          arcVisaType: user.arcVisaType,
          arcExpiryDate: user.arcExpiryDate,
          arcIssuingAuth: user.arcIssuingAuth,
          primaryAcctId: user.primaryAcctId,
          primaryCardId: user.primaryCardId,

          pinCode,
          agreements,
        },
        {
          onSuccess: () => {
            console.log('🎉 회원가입 & 자동 로그인 성공');
            router.replace('/'); // ✅ 홈으로 이동
          },
          onError: (err) => {
            console.error('❌ 회원가입 실패:', err);
            Alert.alert('회원가입 실패', '회원가입 중 문제가 발생했습니다. 다시 시도해주세요.');
            setStep(1);
            setFirstPin('');
            setPin('');
          },
        },
      );
    },
    [tempKey, user, agreements, signup, setUserField],
  );

  // PIN 입력 완료 시 동작
  useEffect(() => {
    if (pin.length === LENGTH) {
      if (step === 1) {
        // 첫 번째 입력 완료 → 2차 확인으로 이동
        setFirstPin(pin);
        setPin('');
        setStep(2);
        setError(null);
      } else {
        // 두 번째 입력 → 첫 번째와 비교
        if (pin === firstPin) {
          handleSignup(pin); // 회원가입 실행
        } else {
          setError('PIN does not match. Try again.');
          setFirstPin('');
          setPin('');
          setStep(1); // 다시 처음부터
        }
      }
    }
  }, [pin, step, firstPin, handleSignup]);

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      {/* 상단 문구 + PIN 점 표시 */}
      <View className="flex-1 items-center justify-center">
        <PinDisplay title={step === 1 ? 'Set your PIN' : 'Confirm your PIN'} value={pin} />
        {error && <Text className="mt-4 text-errorColor">{error}</Text>}
      </View>

      {/* 키패드 */}
      <Keypad
        onNumberPress={onNumberPress}
        onBackspace={onBackspace}
        disabled={pin.length >= LENGTH || isPending}
        className="shadow-[0px_-4px_16px_rgba(0,0,0,0.06)]"
      />
    </SafeAreaView>
  );
}
