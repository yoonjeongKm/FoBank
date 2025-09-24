import { useState, useEffect } from 'react';
import { Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import PhoneFormInput from '@/features/user/components/ui/PhoneFormInput';
import { Button } from '@/features/shared/components/ui/button/Button';

// 현재는 mockVerify만 사용 (테스트용)
import { mockVerify } from '@/features/user/api/phone.api';
// TODO: 나중에는 실제 인증 API로 교체 예정
// import { sendOtpSms, verifyOtpSms } from '@/features/user/api/phone.api';

import { useAuthStore } from '@/features/shared/store/authStore';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';

export default function PhoneAuthPage() {
  const [phone, setPhone] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [timeLeft, setTimeLeft] = useState(180);

  // AlertModal 상태
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);

  // ------------------- 번호 검증 -------------------
  const validatePhoneNumber = (phoneNumber: string) => {
    const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
    if (cleanNumber.length === 0) {
      setErrorMessage('휴대폰 번호를 입력해주세요');
    } else if (cleanNumber.length < 11) {
      setErrorMessage('휴대폰 번호는 11자리로 입력해주세요');
    } else if (cleanNumber.length > 11) {
      setErrorMessage('휴대폰 번호는 11자리 이하로 입력해주세요');
    } else {
      setErrorMessage('');
    }
  };

  // ------------------- 입력 핸들러 -------------------
  const handlePhoneChange = (text: string) => {
    const cleanNumber = text.replace(/[^0-9]/g, '').slice(0, 11);
    setPhone(cleanNumber);
    validatePhoneNumber(cleanNumber);
  };

  // ------------------- 타이머 -------------------
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isModalVisible && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isModalVisible, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ------------------- API 연결 -------------------

  const handleSendOtp = async () => {
    try {
      const res = await mockVerify(phone);
      useAuthStore.getState().setTempKey(res.tempKey);

      console.log('tempKey 발급 완료:', res.tempKey);

      setIsModalVisible(true);
      setTimeLeft(180);
    } catch (error) {
      console.error('mock 인증 실패:', error);
      setErrorMessage('인증 요청에 실패했습니다.');
    }
  };

  const handleResend = async () => {
    try {
      const res = await mockVerify(phone);
      useAuthStore.getState().setTempKey(res.tempKey);

      console.log('tempKey 재발급 완료:', res.tempKey);

      setTimeLeft(180);
      setCode('');
    } catch (error) {
      console.error('재전송 실패:', error);
      setErrorMessage('인증번호 재전송에 실패했습니다.');
    }
  };

  /**
   * 인증번호 확인 핸들러
   * - 현재는 더미 응답 사용
   * - 추후 verifyOtpSms API 연동 예정
   */
  const handleVerifyOtp = async () => {
    if (code.length === 6) {
      // 더미 응답
      const dummyResponse = {
        status: 200,
        message: '인증 성공',
        data: {
          phoneNo: phone,
          correct: true,
          newUser: true, // true → 신규 회원 / false → 기존 회원
          tempKey: 'dummy-temp-key-123456',
        },
      };

      useAuthStore.getState().setTempKey(dummyResponse.data.tempKey);

      console.log('인증 성공 응답:', dummyResponse);

      // AlertModal 띄우기
      setIsNewUser(dummyResponse.data.newUser);
      setAlertMessage(
        dummyResponse.data.newUser
          ? '신규 회원입니다. 회원가입을 진행해주세요.'
          : '기존 회원입니다. 비밀번호를 입력해주세요.',
      );
      setAlertVisible(true);
    } else {
      setErrorMessage('인증번호가 올바르지 않습니다.');
    }
  };

  // ------------------- UI -------------------
  return (
    <>
      <SignupLayout
        title="휴대폰 번호를 입력해주세요."
        subTitle="본인 인증을 위해 필요합니다."
        buttonText="확인"
        isButtonDisabled={phone.length !== 11 || errorMessage !== ''}
        onPress={handleSendOtp}
      >
        <PhoneFormInput
          label="휴대폰 번호"
          required
          value={phone}
          onChangeText={handlePhoneChange}
          errorMessage={errorMessage || undefined}
        />
      </SignupLayout>

      <ModalBottom
        isVisible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        title="인증번호 입력"
        showBackdrop
      >
        {/* 상단: 휴대폰 번호 + 타이머 */}
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-black body-md-bold">{phone}</Text>
          <Text className={`body-md-bold ${timeLeft <= 30 ? 'text-red-500' : 'text-errorColor'}`}>
            {formatTime(timeLeft)}
          </Text>
        </View>

        {/* 인증번호 입력칸 + 재전송 버튼 */}
        <View className="mb-3 flex-row items-center gap-2">
          <TextInput
            className="flex-1 rounded-md border border-gray-300 p-3"
            placeholder="인증번호 6자리"
            keyboardType="number-pad"
            maxLength={6}
            value={code}
            onChangeText={setCode}
          />
          <Button variant="secondary" size="sm" onPress={handleResend} disabled={timeLeft > 150}>
            <Text className="body-sm-bold">재전송</Text>
          </Button>
        </View>

        {/* 다음 버튼 */}
        <Button
          variant="primary"
          size="md"
          fullWidth
          disabled={code.length !== 6}
          onPress={handleVerifyOtp}
        >
          <Text className="text-white body-md-bold">다음</Text>
        </Button>
      </ModalBottom>

      {/* AlertModal */}
      <AlertModal
        isVisible={alertVisible}
        onClose={() => setAlertVisible(false)}
        title="알림"
        variant="single-confirm-btn"
        confirmText="확인"
        onConfirm={() => {
          setAlertVisible(false);
          if (isNewUser) {
            router.push('/common/OnboardingPage');
          } else {
            router.push('/payment/VerificationPage');
          }
        }}
      >
        <Text className="body-md">{alertMessage}</Text>
      </AlertModal>
    </>
  );
}
