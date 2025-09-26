import { useState, useEffect } from 'react';
import { Text, TextInput, View, Switch } from 'react-native'; // ✅ Switch 추가
import { router, useLocalSearchParams } from 'expo-router';

import SignupLayout from '@/features/user/components/layout/SignupLayout';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import PhoneFormInput from '@/features/user/components/ui/PhoneFormInput';
import { Button } from '@/features/shared/components/ui/button/Button';

import { mockVerify } from '@/features/user/api/phone.api'; // ✅ mock API
import { useAuthStore } from '@/features/shared/store/authStore';
import { useSignupStore } from '@/features/user/store/useSignupStore'; // ✅ Zustand 연결
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import { requireReLogin } from '@/features/shared/utils/authRedirect';

export default function PhoneAuthPage() {
  // ------------------- 쿼리 파라미터 -------------------
  const params = useLocalSearchParams<{ resetPin?: string }>();
  
  // ------------------- Zustand -------------------
  const setUserField = useSignupStore((s) => s.setUserField);

  // ------------------- 로컬 상태 -------------------
  const [phone, setPhone] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [timeLeft, setTimeLeft] = useState(180);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [isNewUser, setIsNewUser] = useState(false); // ✅ 토글로 직접 관리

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

  // ------------------- API -------------------
  const sendOtp = async (isResend = false) => {
    try {
      const res = await mockVerify(phone); // MockResponse
      const tempKey = res.tempKey; // ✅ 응답값에서 tempKey 추출
      useAuthStore.getState().setTempKey(tempKey); // zustand에 저장

      setIsModalVisible(true);
      setTimeLeft(180);
      if (isResend) setCode('');
    } catch (error: any) {
      // 백엔드 에러 메시지가 있으면 사용, 없으면 기본 처리
      const errorMsg = error?.response?.data?.message || error?.message;
      if (errorMsg) {
        setErrorMessage(errorMsg);
      } else {
        // API가 완성되지 않은 상태에서만 임시 메시지
        setErrorMessage(isResend ? '재전송에 실패했습니다.' : '인증 요청에 실패했습니다.');
      }
    }
  };

  const handleVerifyOtp = async () => {
    if (code.length === 6) {
      setUserField('phoneNo', phone);

      if (isNewUser) {
        setAlertMessage('신규 회원입니다. 회원가입을 진행해주세요.');
      } else {
        setAlertMessage('기존 회원입니다. 로그인을 진행해주세요.');
      }
      setAlertVisible(true);
    } else {
      setErrorMessage('인증번호는 6자리로 입력해주세요.');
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
        onPress={() => sendOtp(false)}
      >
        <PhoneFormInput
          label="휴대폰 번호"
          required
          value={phone}
          onChangeText={handlePhoneChange}
          errorMessage={errorMessage || undefined}
        />

        {/* ✅ 개발용 토글 */}
        <View className="mt-4 flex-row items-center gap-2">
          <Text className="body-md-bold">신규 회원 여부:</Text>
          <Switch value={isNewUser} onValueChange={setIsNewUser} />
          <Text>{isNewUser ? '신규 회원' : '기존 회원'}</Text>
        </View>
      </SignupLayout>

      <ModalBottom
        isVisible={isModalVisible}
        onClose={() => {
          setIsModalVisible(false);
          setTimeLeft(180);
          setCode('');
        }}
        title="인증번호 입력"
        showBackdrop
      >
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-black body-md-bold">{phone}</Text>
          <Text className={`body-md-bold ${timeLeft <= 30 ? 'text-red-500' : 'text-errorColor'}`}>
            {formatTime(timeLeft)}
          </Text>
        </View>

        <View className="mb-3 flex-row items-center gap-2">
          <TextInput
            className="flex-1 rounded-md border border-gray-300 p-3"
            placeholder="인증번호 6자리"
            keyboardType="number-pad"
            maxLength={6}
            value={code}
            onChangeText={(text) => {
              setCode(text);
              setErrorMessage('');
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            onPress={() => sendOtp(true)}
            disabled={timeLeft > 150}
          >
            <Text className="body-sm-bold">재전송</Text>
          </Button>
        </View>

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

      <AlertModal
        isVisible={alertVisible}
        onClose={() => setAlertVisible(false)}
        title="알림"
        variant="single-confirm-btn"
        confirmText="확인"
        onConfirm={() => {
          setAlertVisible(false);
          if (params.resetPin === 'true') {
            // PIN 재설정 플로우
            router.push('/payment/VerificationPage?mode=reset');
          } else if (isNewUser) {
            router.push('/common/OnboardingPage'); // 신규 유저 → 회원가입 온보딩
          } else {
            requireReLogin(); // 기존 유저 → PIN 로그인
          }
        }}
      >
        <Text className="body-md">{alertMessage}</Text>
      </AlertModal>
    </>
  );
}
