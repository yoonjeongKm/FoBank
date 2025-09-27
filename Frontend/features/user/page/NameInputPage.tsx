import { useState, useEffect } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import NameFormInput from '@/features/user/components/ui/NameFormInput';
import { useAuthStore } from '@/features/shared/store/authStore';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import { updateUserInfo } from '@/features/user/api/auth.api';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NameInputPage() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const isEditMode = params.mode === 'edit'; // 수정 모드인지 확인

  const { user: authUser, setUserInfo } = useAuthStore(); // 현재 로그인된 사용자 정보
  const { user: signupUser, setUserField } = useSignupStore();

  const [commonError, setCommonError] = useState<string | undefined>(undefined);
  const [isNameValid, setIsNameValid] = useState(false); // NameFormInput에서 전달받음
  const [isLoading, setIsLoading] = useState(false);

  // 수정 모드일 때만 기존 사용자 정보를 SignupStore에 초기 설정
  useEffect(() => {
    if (isEditMode && authUser) {
      setUserField('firstNm', authUser.firstNm || '');
      setUserField('middleNm', authUser.middleNm || '');
      setUserField('lastNm', authUser.lastNm || '');
      setIsNameValid(true); // 기존 정보가 있으면 유효한 것으로 간주
    }
  }, [isEditMode, authUser, setUserField]);

  const handleNext = async () => {
    if (!isNameValid) {
      setCommonError('Please enter your last name and first name correctly.');
      return;
    }

    setCommonError(undefined);

    if (isEditMode) {
      try {
        setIsLoading(true);

        // 변경된 필드만 API 요청에 포함
        const updateData: any = {};

        // 기존 값과 다른 경우만 포함
        if (signupUser.firstNm !== (authUser?.firstNm || '')) {
          updateData.firstNm = signupUser.firstNm || ''; // 빈 문자열도 허용
        }
        if (signupUser.middleNm !== (authUser?.middleNm || '')) {
          updateData.middleNm = signupUser.middleNm || ''; // 빈 문자열도 허용
        }
        if (signupUser.lastNm !== (authUser?.lastNm || '')) {
          updateData.lastNm = signupUser.lastNm || ''; // 빈 문자열도 허용
        }

        console.log('🔄 변경된 이름 필드들:', updateData);

        // 회원정보 수정 API 호출
        const response = await updateUserInfo(updateData);

        console.log('✅ 이름 수정 성공:', response);

        // Zustand 상태 업데이트
        if (authUser) {
          setUserInfo({
            ...authUser,
            firstNm: signupUser.firstNm,
            middleNm: signupUser.middleNm,
            lastNm: signupUser.lastNm,
            fullNm:
              response.updatedFields.fullName ||
              `${signupUser.firstNm} ${signupUser.middleNm} ${signupUser.lastNm}`.trim(),
          });
        }

        router.back(); // 마이페이지로 돌아가기
      } catch (error: any) {
        console.error('❌ 이름 수정 실패:', error);

        // HTTP 상태 코드별 에러 메시지 처리
        if (error.response?.status === 409) {
          // ALREADY_SAME_VALUE 에러
          setCommonError('The name you entered is the same as your current name.');
        } else if (error.response?.status === 400) {
          setCommonError('Invalid name format. Please check your input.');
        } else if (error.response?.status === 500) {
          setCommonError('Server error occurred. Please try again later.');
        } else {
          setCommonError('Failed to update name. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    } else {
      // 회원가입 플로우 계속 진행
      router.push('/user/EmailInputPage');
    }
  };

  return (
    <SignupLayout
      title={isEditMode ? 'Update your name' : 'Please enter your name'}
      subTitle="Please enter the same name as shown on your passport or ID card."
      buttonText={isEditMode ? (isLoading ? 'Saving...' : 'Save') : 'Next'}
      onPress={handleNext}
      isButtonDisabled={!isNameValid || isLoading} // 유효하지 않거나 로딩 중이면 비활성화
    >
      <SafeAreaView className="mt-4" edges={['top']}>
        <NameFormInput
          required={!isEditMode} // 편집 모드에서는 필수가 아님
          errorMessage={commonError}
          onValidityChange={setIsNameValid} // 유효성 결과 받음
          isEditMode={isEditMode} // 편집 모드 전달
        />
      </SafeAreaView>
    </SignupLayout>
  );
}
