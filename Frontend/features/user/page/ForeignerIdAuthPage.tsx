import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';

import SignupLayout from '@/features/user/components/layout/SignupLayout';
import ForeignerRegFormInput from '@/features/user/components/ui/ForeignerRegFormInput';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import { verifyArc } from '@/features/user/api/foreignerId.api';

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
    // 전체 이름 생성 (firstNm, middleNm, lastNm 조합)
    const fullName = [user.firstNm, user.middleNm, user.lastNm]
      .filter(Boolean)
      .join(' ')
      .trim();

    // 필수 필드 검증
    if (!fullName || !user.arcNo || !user.arcIssueDate) {
      setError('Name, foreign registration number and issue date are required.');
      return;
    }
    setError(undefined);

    setLoading(true);

    try {
      const requestData = {
        arcNm: fullName,
        arcNo: user.arcNo,
        arcIssueDate: user.arcIssueDate,
        arcSerialNo: user.arcSerialNo,
      };

      console.log('📋 외국인등록증 검증 시작 (상세):', {
        ...requestData,
        '데이터 타입 체크': {
          arcNm: `"${fullName}" (길이: ${fullName.length}, 타입: ${typeof fullName})`,
          arcNo: `"${user.arcNo}" (길이: ${user.arcNo?.length}, 타입: ${typeof user.arcNo})`,
          arcIssueDate: `"${user.arcIssueDate}" (길이: ${user.arcIssueDate?.length}, 타입: ${typeof user.arcIssueDate})`,
          arcSerialNo: `"${user.arcSerialNo}" (타입: ${typeof user.arcSerialNo})`,
        },
      });

      // 새로운 ARC 검증 API 호출
      const response = await verifyArc(requestData);

      console.log('📋 외국인등록증 검증 성공:', response);

      if (!response.matched) {
        setError('Foreign registration card information is incorrect.');
        setLoading(false);
        return;
      }

      // 검증 성공 시: 로딩 → 성공 화면 → 이동
      setTimeout(() => {
        setLoading(false);
        setSuccess(true); // 성공 화면 표시
        setTimeout(() => {
          router.push('/payment/VerificationPage'); // 2초 뒤 다음 페이지 이동
        }, 2000);
      }, 1500);

    } catch (error: any) {
      console.error('❌ 외국인등록증 검증 실패:', error);
      
      // 에러 타입별 처리
      if (error?.response?.status === 400) {
        setError('Invalid date format. Please check your issue date.');
      } else if (error?.response?.status === 404) {
        setError('Foreign registration card information not found or incorrect.');
      } else if (error?.response?.status === 500) {
        setError('A server error occurred. Please try again later.');
      } else {
        // 백엔드 에러 메시지가 있으면 사용, 없으면 기본 처리
        const errorMsg = error?.response?.data?.message || error?.message;
        if (errorMsg) {
          setError(errorMsg);
        } else {
          setError('An error occurred during verification. Please try again.');
        }
      }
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
      isButtonDisabled={!user.firstNm || !user.arcNo || !user.arcIssueDate}
    >
      <View className="mt-4 space-y-4">
        <ForeignerRegFormInput
          fullName={[user.firstNm, user.middleNm, user.lastNm].filter(Boolean).join(' ').trim()}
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
