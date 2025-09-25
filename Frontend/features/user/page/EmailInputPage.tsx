import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import EmailFormInput from '@/features/user/components/ui/EmailFormInput';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import publicAxios from '@/features/shared/api/publicAxios';

export default function EmailInputPage() {
  const user = useSignupStore((s) => s.user);
  const setUserField = useSignupStore((s) => s.setUserField);
  const emailChecked = useSignupStore((s) => s.emailChecked);
  const setEmailChecked = useSignupStore((s) => s.setEmailChecked);

  const [error, setError] = useState<string | undefined>(undefined);
  const [success, setSuccess] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  // 이메일 중복 검사
  const checkEmailDuplicate = async () => {
    if (!user.email) {
      setError('이메일을 입력해주세요.');
      setSuccess(undefined);
      return;
    }
    if (!isValidEmail(user.email)) {
      setError('올바른 이메일 주소를 입력해주세요.');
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
        setSuccess('사용 가능한 이메일입니다.');
      } else {
        setEmailChecked(false);
        setError('이미 사용 중인 이메일입니다.');
      }
    } catch (err) {
      console.error('이메일 중복 검사 실패:', err);
      setError('이메일 중복 검사에 실패했습니다.');
      setEmailChecked(false);
    } finally {
      setLoading(false);
    }
  };

  // 다음 단계
  const handleNext = () => {
    if (!user.email) {
      setError('이메일은 필수 입력 항목입니다.');
      setSuccess(undefined);
      return;
    }
    if (!isValidEmail(user.email)) {
      setError('올바른 이메일 주소를 입력해주세요.');
      setSuccess(undefined);
      return;
    }
    if (!emailChecked) {
      setError('이메일 중복 검사를 완료해주세요.');
      setSuccess(undefined);
      return;
    }

    setError(undefined);
    console.log('입력된 이메일:', user.email);

    router.push('/user/ForeignerIdAuthPage');
  };

  return (
    <SignupLayout
      title="이메일을 입력해주세요"
      subTitle={'회원 확인 및 가입 진행을 위해 이메일을 \n입력해 주세요'}
      buttonText="다음"
      onPress={handleNext}
      isButtonDisabled={!user.email || !emailChecked}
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
