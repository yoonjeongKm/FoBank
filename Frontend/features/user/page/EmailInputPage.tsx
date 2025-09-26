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
  const handleNext = () => {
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

    router.push('/user/ForeignerIdAuthPage');
  };

  return (
    <SignupLayout
      title="Please enter your email"
      subTitle={'Please enter your email for \nmember verification and registration'}
      buttonText="Next"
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
