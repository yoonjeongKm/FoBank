import { useState, useEffect } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import EmailFormInput from '@/features/user/components/ui/EmailFormInput';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import { useAuthStore } from '@/features/shared/store/authStore';
import publicAxios from '@/features/shared/api/publicAxios';
import { updateUserInfo } from '@/features/user/api/auth.api';

export default function EmailInputPage() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const isEditMode = params.mode === 'edit'; // 수정 모드인지 확인
  
  const { user: authUser, setUserInfo } = useAuthStore(); // 현재 로그인된 사용자 정보
  const user = useSignupStore((s) => s.user);
  const setUserField = useSignupStore((s) => s.setUserField);
  const emailChecked = useSignupStore((s) => s.emailChecked);
  const setEmailChecked = useSignupStore((s) => s.setEmailChecked);

  // 수정 모드일 때만 기존 사용자 정보를 SignupStore에 초기 설정
  useEffect(() => {
    if (isEditMode && authUser?.email) {
      setUserField('email', authUser.email);
      setEmailChecked(true); // 현재 사용 중인 이메일이므로 검증 완료로 설정
    }
  }, [isEditMode, authUser, setUserField, setEmailChecked]);

  const [error, setError] = useState<string | undefined>(undefined);
  const [success, setSuccess] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  // 이메일 중복 검사
  const checkEmailDuplicate = async () => {
    if (!user.email) {
      setError('Please enter your email.');
      setSuccess(undefined);
      return;
    }
    if (!isValidEmail(user.email)) {
      setError('Please enter a valid email address.');
      setSuccess(undefined);
      return;
    }

    setError(undefined);
    setSuccess(undefined);
    setLoading(true);

    try {
      const { data } = await publicAxios.get('/api/user/email', {
        params: { email: user.email },
      });

      if (data?.data?.available) {
        setEmailChecked(true);
        setSuccess('This email is available.');
      } else {
        setEmailChecked(false);
        setError('This email is already in use.');
      }
    } catch (err) {
      setError('Email duplicate check failed.');
      setEmailChecked(false);
    } finally {
      setLoading(false);
    }
  };

  // 다음 단계
  const handleNext = async () => {
    if (!user.email) {
      setError('Email is a required field.');
      setSuccess(undefined);
      return;
    }
    if (!isValidEmail(user.email)) {
      setError('Please enter a valid email address.');
      setSuccess(undefined);
      return;
    }
    if (!emailChecked) {
      setError('Please complete the email duplicate check.');
      setSuccess(undefined);
      return;
    }

    setError(undefined);

    if (isEditMode) {
      try {
        setSaveLoading(true);
        
        // 회원정보 수정 API 호출
        const response = await updateUserInfo({
          email: user.email,
        });
        
        console.log('✅ 이메일 수정 성공:', response);
        
        // Zustand 상태 업데이트
        if (authUser) {
          setUserInfo({
            ...authUser,
            email: user.email,
          });
        }
        
        router.back(); // 마이페이지로 돌아가기
      } catch (error: any) {
        console.error('❌ 이메일 수정 실패:', error);
        
        // HTTP 상태 코드별 에러 메시지 처리
        if (error.response?.status === 409) {
          // ALREADY_SAME_VALUE 또는 EMAIL_ALREADY_EXISTS 에러
          const errorMessage = error.response?.data?.message;
          if (errorMessage?.includes('same')) {
            setError('The email you entered is the same as your current email.');
          } else {
            setError('This email is already in use by another account.');
          }
        } else if (error.response?.status === 400) {
          setError('Invalid email format. Please check your input.');
        } else if (error.response?.status === 500) {
          setError('Server error occurred. Please try again later.');
        } else {
          setError('Failed to update email. Please try again.');
        }
      } finally {
        setSaveLoading(false);
      }
    } else {
      // 회원가입 플로우 계속 진행
      router.push('/user/ForeignerIdAuthPage');
    }
  };

  return (
    <SignupLayout
      title={isEditMode ? "Update your email" : "Please enter your email"}
      subTitle={isEditMode ? 'Please enter your email for \nverification' : 'Please enter your email for \nmember verification and registration'}
      buttonText={isEditMode ? (saveLoading ? "Saving..." : "Save") : "Next"}
      onPress={handleNext}
      isButtonDisabled={!user.email || !emailChecked || saveLoading}
    >
      <View className="mt-4">
        <EmailFormInput
          value={user.email ?? ''}
          onChangeText={(text) => setUserField('email', text)}
          required
          errorMessage={error}
          successMessage={success} // 성공 메시지 내려줌
          onPressCheck={checkEmailDuplicate}
          isChecking={loading}
          disabledCheck={!user.email || !isValidEmail(user.email)}
        />
      </View>
    </SignupLayout>
  );
}
