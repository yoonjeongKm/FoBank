import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';

import SignupLayout from '@/features/user/components/layout/SignupLayout';
import ForeignerRegFormInput from '@/features/user/components/ui/ForeignerRegFormInput';
import { useSignupStore } from '@/features/user/store/useSignupStore';
// import { verifyForeignerId } from '@/features/user/api/foreignerId.api';
// import type { ForeignerIdVerifyResponse } from '@/features/user/types/foreignerId.response.dto';

import LoadingPage from '@/features/shared/page/loading/LoadingPage';
import FoFoSvg from '@/features/shared/components/ui/FoFo/FoFo';
import CompletePage from '@/features/shared/page/complete/CompletePage';

export default function ForeignerIdAuthPage() {
  const user = useSignupStore((s) => s.user);
  const setUserField = useSignupStore((s) => s.setUserField);

  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false); // ✅ 성공 상태 추가

  /**
   * 다음 버튼 클릭 핸들러
   */
  const handleNext = async () => {
    if (!user.arcNo || !user.arcIssueDate) {
      setError('Foreign registration number and issue date are required.');
      return;
    }
    setError(undefined);

    setLoading(true);

    try {
      // TODO: 추후 실제 API 연동 시 주석 해제
      /*
      const response: ForeignerIdVerifyResponse = await verifyForeignerId({
        arcNo: user.arcNo,
        arcIssueDate: user.arcIssueDate,
        arcSerialNo: user.arcSerialNo,
      });

      if (!response.data.verified) {
        setError('외국인 등록증 정보가 올바르지 않습니다.');
        setLoading(false);
        return;
      }
      */

      // (임시) 인증 성공 시: 로딩 → 성공 화면 → 이동
      setTimeout(() => {
        setLoading(false);
        setSuccess(true); // 성공 화면 표시
        setTimeout(() => {
          router.push('/payment/VerificationPage'); // 2초 뒤 다음 페이지 이동
        }, 2000);
      }, 1500);
    } catch (e) {
      setError('An error occurred during verification.');
      setLoading(false);
    }
  };

  // 로딩 화면
  if (loading) {
    return (
      <LoadingPage
        content={'Verifying if this is\nyour ID card'}
        components={<FoFoSvg />}
      />
    );
  }

  // 성공 화면
  if (success) {
    return (
      <CompletePage content={'We have verified\nyour ID card.'} />
    );
  }

  // 기본 입력 화면
  return (
    <SignupLayout
      title="Please enter your foreign registration information"
      subTitle={
        'If accurate information is not confirmed, \nall FoBank services may be restricted.'
      }
      buttonText="Verify ID"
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
