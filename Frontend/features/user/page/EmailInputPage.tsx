import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import EmailFormInput from '@/features/user/components/ui/EmailFormInput';
import { useSignupStore } from '@/features/user/store/useSignupStore';

export default function EmailInputPage() {
  // Zustand store 연결
  const user = useSignupStore((s) => s.user);
  const setUserField = useSignupStore((s) => s.setUserField);

  // 에러 메시지 상태
  const [error, setError] = useState<string | undefined>(undefined);

  // 이메일 정규식 (간단 버전)
  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleNext = () => {
    if (!user.email) {
      setError('이메일은 필수 입력 항목입니다.');
      return;
    }

    if (!isValidEmail(user.email)) {
      setError('올바른 이메일 주소를 입력해주세요.');
      return;
    }

    setError(undefined);

    console.log('입력된 이메일:', user.email);

    // 다음 단계 이동 (예: 비밀번호 입력 페이지)
    // router.push('/user/PasswordInputPage');
  };

  return (
    <SignupLayout
      title="이메일을 입력해주세요"
      subTitle={'회원 확인 및 가입 진행을 위해 이메일을 \n입력해 주세요'}
      buttonText="다음"
      onPress={handleNext}
      isButtonDisabled={!user.email}
    >
      <View className="mt-4">
        <EmailFormInput
          value={user.email ?? ''}
          onChangeText={(text) => setUserField('email', text)}
          required
          errorMessage={error}
        />
      </View>
    </SignupLayout>
  );
}
