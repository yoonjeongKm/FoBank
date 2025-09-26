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
      setCommonError('Please enter your last name and first name correctly.');
      return;
    }

    setCommonError(undefined);

    router.push('/user/EmailInputPage');
  };

  return (
    <SignupLayout
      title="Please enter your name"
      subTitle="Please enter the same name as shown on your passport or ID card."
      buttonText="Next"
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