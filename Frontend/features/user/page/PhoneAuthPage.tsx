import { useState, useEffect } from 'react';
import { Text, TextInput, View, Switch, Alert } from 'react-native'; // ✅ Switch, Alert 추가
import { router, useLocalSearchParams } from 'expo-router';

import SignupLayout from '@/features/user/components/layout/SignupLayout';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import PhoneFormInput from '@/features/user/components/ui/PhoneFormInput';
import { Button } from '@/features/shared/components/ui/button/Button';

import { mockVerify, verifyOtpSms } from '@/features/user/api/phone.api'; // ✅ mock API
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
  const [isLoading, setIsLoading] = useState(false); // ✅ 로딩 상태 추가

  // ------------------- 번호 검증 -------------------
  const validatePhoneNumber = (phoneNumber: string) => {
    const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
    if (cleanNumber.length === 0) {
      setErrorMessage('Please enter your phone number');
    } else if (cleanNumber.length < 11) {
      setErrorMessage('Please enter an 11-digit phone number');
    } else if (cleanNumber.length > 11) {
      setErrorMessage('Please enter a phone number with 11 digits or less');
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

  // ------------------- 네트워크 연결 확인 -------------------
  const checkNetworkConnection = async () => {
    try {
      // 간단한 네트워크 연결 테스트
      const response = await fetch('https://www.google.com', {
        method: 'HEAD',
        // timeout: 5000
      });
      return response.ok;
    } catch (error) {
      console.error('❌ 네트워크 연결 확인 실패:', error);
      return false;
    }
  };

  // ------------------- API -------------------
  const sendOtp = async (isResend = false) => {
    if (isLoading) return; // 중복 요청 방지

    setIsLoading(true);
    setErrorMessage(''); // 이전 에러 메시지 초기화

    try {
      console.log('📱 iOS 휴대폰 인증 시작:', { phone, isResend });

      // 네트워크 연결 확인
      const isConnected = await checkNetworkConnection();
      if (!isConnected) {
        setErrorMessage('Please check your network connection.');
        return;
      }

      const res = await mockVerify(phone); // MockResponse
      console.log('📱 iOS 휴대폰 인증 성공:', res);

      const tempKey = res.tempKey; // ✅ 응답값에서 tempKey 추출
      useAuthStore.getState().setTempKey(tempKey); // zustand에 저장

      setIsModalVisible(true);
      setTimeLeft(180);
      if (isResend) setCode('');
      setErrorMessage(''); // 성공 시 에러 메시지 초기화
    } catch (error: any) {
      console.error('❌ iOS 휴대폰 인증 실패:', error);

      // iOS 특화 에러 처리
      if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
        setErrorMessage('Please check your network connection.');
      } else if (error?.response?.status === 403) {
        setErrorMessage('Server access denied.');
      } else if (error?.response?.status === 500) {
        setErrorMessage('A server error occurred. Please try again later.');
      } else if (error?.message?.includes('timeout')) {
        setErrorMessage('Request timeout. Please try again.');
      } else {
        // 백엔드 에러 메시지가 있으면 사용, 없으면 기본 처리
        const errorMsg = error?.response?.data?.message || error?.message;
        if (errorMsg) {
          setErrorMessage(errorMsg);
        } else {
          // API가 완성되지 않은 상태에서만 임시 메시지
          setErrorMessage(isResend ? 'Resend failed.' : 'Authentication request failed.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (code.length !== 6) {
      setErrorMessage('Please enter a 6-digit verification code.');
      return;
    }

    if (isLoading) return; // 중복 요청 방지

    setIsLoading(true);
    setErrorMessage(''); // 이전 에러 메시지 초기화

    try {
      console.log('📱 iOS 인증번호 검증 시작:', { phone, code });

      // 실제 인증번호 검증 API 호출
      const res = await verifyOtpSms({
        phoneNo: phone,
        verificationCode: code,
      });

      console.log('📱 iOS 인증번호 검증 성공:', res);

      // 휴대폰 번호를 SignupStore에 저장
      setUserField('phoneNo', phone);

      // tempKey를 AuthStore에 저장 (API 응답에서 받은 값 사용)
      if (res.data?.tempKey) {
        useAuthStore.getState().setTempKey(res.data.tempKey);
      }

      // 사용자 상태에 따라 알림 메시지 설정
      if (res.data?.newUser) {
        setAlertMessage('You are a new user. Please proceed with registration.');
        setIsNewUser(true);
      } else {
        setAlertMessage('You are an existing user. Please proceed with login.');
        setIsNewUser(false);
      }

      setAlertVisible(true);
      setIsModalVisible(false); // 모달 닫기
    } catch (error: any) {
      console.error('❌ iOS 인증번호 검증 실패:', error);

      // iOS 특화 에러 처리
      if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
        setErrorMessage('Please check your network connection.');
      } else if (error?.response?.status === 400) {
        setErrorMessage('Invalid verification code.');
      } else if (error?.response?.status === 403) {
        setErrorMessage('Verification time expired. Please request again.');
      } else if (error?.response?.status === 500) {
        setErrorMessage('A server error occurred. Please try again later.');
      } else {
        // 백엔드 에러 메시지가 있으면 사용, 없으면 기본 처리
        const errorMsg = error?.response?.data?.message || error?.message;
        if (errorMsg) {
          setErrorMessage(errorMsg);
        } else {
          setErrorMessage('Verification code validation failed.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------- UI -------------------
  return (
    <>
      <SignupLayout
        title="Please enter your phone number."
        subTitle="Required for identity verification."
        buttonText={isLoading ? 'Requesting verification...' : 'Confirm'}
        isButtonDisabled={phone.length !== 11 || errorMessage !== '' || isLoading}
        onPress={() => sendOtp(false)}
      >
        <PhoneFormInput
          label="Phone Number"
          required
          value={phone}
          onChangeText={handlePhoneChange}
          errorMessage={errorMessage || undefined}
        />

        {/* ✅ 개발용 토글 */}
        <View className="mt-4 flex-row items-center gap-2">
          <Text className="body-md-bold">New User Status:</Text>
          <Switch value={isNewUser} onValueChange={setIsNewUser} />
          <Text>{isNewUser ? 'New User' : 'Existing User'}</Text>
        </View>
      </SignupLayout>

      <ModalBottom
        isVisible={isModalVisible}
        onClose={() => {
          setIsModalVisible(false);
          setTimeLeft(180);
          setCode('');
        }}
        title="Enter Verification Code"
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
            placeholder="6-digit verification code"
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
            disabled={timeLeft > 150 || isLoading}
          >
            <Text className="body-sm-bold">{isLoading ? 'Sending...' : 'Resend'}</Text>
          </Button>
        </View>

        <Button
          variant="primary"
          size="md"
          fullWidth
          disabled={code.length !== 6 || isLoading}
          onPress={handleVerifyOtp}
        >
          <Text className="text-white body-md-bold">{isLoading ? 'Verifying...' : 'Next'}</Text>
        </Button>
      </ModalBottom>

      <AlertModal
        isVisible={alertVisible}
        onClose={() => setAlertVisible(false)}
        title="Notification"
        variant="single-confirm-btn"
        confirmText="Confirm"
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
