import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import ForeignerRegFormInput from '@/features/user/components/ui/ForeignerRegFormInput';
import { useSignupStore } from '@/features/user/store/useSignupStore';

export default function ForeignerIdAuthPage() {
  const user = useSignupStore((s) => s.user);
  const setUserField = useSignupStore((s) => s.setUserField);

  const [error, setError] = useState<string | undefined>(undefined);

  const handleNext = () => {
    if (!user.arcNo || !user.arcIssueDate) {
      setError('외국인등록번호와 발급일자는 필수입니다.');
      return;
    }
    setError(undefined);

    console.log('입력된 외국인 등록증:', {
      arcNo: user.arcNo,
      issueDate: user.arcIssueDate,
      serialNo: user.arcSerialNo,
    });

    // router.push('/user/PasswordInputPage');
  };

  return (
    <SignupLayout
      title="외국인 등록증 정보를 입력해주세요"
      subTitle={
        '정확한 정보 입력이 확인되지 않으면 \nFoBank의 모든 서비스 이용이 제한될 수 있어요.'
      }
      buttonText="신분증 인증하기"
      onPress={handleNext}
        isButtonDisabled={!user.arcNo || !user.arcIssueDate}
    >
      <View className="mt-4 space-y-4">
        <ForeignerRegFormInput
          arcNo={user.arcNo ?? ''}
          issueDate={user.arcIssueDate ?? ''}
          serialNo={user.arcSerialNo ?? ''}
          onChangeArcNo={(val) => setUserField('arcNo', val)}
          onChangeIssueDate={(val) => setUserField('arcIssueDate', val)}
          onChangeSerialNo={(val) => setUserField('arcSerialNo', val)}
          errorMessage={error}
        />
      </View>
    </SignupLayout>
  );
}
