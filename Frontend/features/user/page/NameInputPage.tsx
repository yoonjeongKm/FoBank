import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import NameFormInput from '@/features/user/components/ui/NameFormInput';

export default function NameInputPage() {

  const [commonError, setCommonError] = useState<string | undefined>(undefined);
  const [isNameValid, setIsNameValid] = useState(false); // NameFormInput에서 전달받음

  const handleNext = () => {
    if (!isNameValid) {
      setCommonError('성(Last Name)과 이름(First Name)을 올바르게 입력해주세요.');
      return;
    }

    setCommonError(undefined);

    router.push('/user/EmailInputPage');
  };

  return (
    <SignupLayout
      title="이름을 입력해주세요"
      subTitle="여권 혹은 신분증에 기재된 이름과 동일하게 입력해주세요."
      buttonText="다음"
      onPress={handleNext}
      isButtonDisabled={!isNameValid} // 유효하지 않으면 비활성화
    >
      <View className="mt-4">
        <NameFormInput
          required
          errorMessage={commonError}
          onValidityChange={setIsNameValid} // 유효성 결과 받음
        />
      </View>
    </SignupLayout>
  );
}