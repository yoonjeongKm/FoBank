import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import NameFormInput from '@/features/user/components/ui/NameFormInput';
import { useSignupStore } from '@/features/user/store/useSignupStore';

export default function NameInputPage() {
  // Zustand 스토어 연결
  const user = useSignupStore((s) => s.user);
  const setUserField = useSignupStore((s) => s.setUserField);

  // 공통 에러 메시지 관리 (예: 서버 응답 등)
  const [commonError, setCommonError] = useState<string | undefined>(undefined);

  const handleNext = () => {
    // 필수 입력 확인
    if (!user.lastNm || !user.firstNm) {
      setCommonError('성(Last Name)과 이름(First Name)은 필수입니다.');
      return;
    }

    // 영문 입력 확인 (간단히 정규식 검사)
    const isEnglish = (value: string) => /^[a-zA-Z]+$/.test(value);

    if (!isEnglish(user.lastNm) || !isEnglish(user.firstNm)) {
      setCommonError('이름은 영문 알파벳만 입력 가능합니다.');
      return;
    }

    setCommonError(undefined);

    console.log('입력된 이름:', {
      lastName: user.lastNm,
      middleName: user.middleNm,
      firstName: user.firstNm,
    });

    // 다음 단계 이동 (예: 이메일 입력 페이지)
    router.push('/user/EmailInputPage');
  };

  return (
    <SignupLayout
      title="이름을 입력해주세요"
      subTitle="여권 혹은 신분증에 기재된 이름과 동일하게 입력해주세요."
      buttonText="다음"
      onPress={handleNext}
      isButtonDisabled={!user.lastNm || !user.firstNm}
    >
      <View className="mt-4">
        <NameFormInput
          lastName={user.lastNm ?? ''}
          middleName={user.middleNm ?? ''}
          firstName={user.firstNm ?? ''}
          onChangeLastName={(text) => setUserField('lastNm', text)}
          onChangeMiddleName={(text) => setUserField('middleNm', text)}
          onChangeFirstName={(text) => setUserField('firstNm', text)}
          required
          errorMessage={commonError} // 공통 에러 메시지 전달
        />
      </View>
    </SignupLayout>
  );
}
