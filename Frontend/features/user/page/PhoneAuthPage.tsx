import { useState, useEffect } from 'react';
import { Text, TextInput, View, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import SignupLayout from '@/features/user/components/layout/SignupLayout';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import PhoneFormInput from '@/features/user/components/ui/PhoneFormInput';
import { Button } from '@/features/shared/components/ui/button/Button';

import { mockVerify, verifyOtpSms, sendSms, verifySms } from '@/features/user/api/phone.api'; // ✅ SMS API 추가
import { useAuthStore } from '@/features/shared/store/authStore';
import { useSignupStore } from '@/features/user/store/useSignupStore'; // ✅ Zustand 연결
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import { updateUserInfo } from '@/features/user/api/auth.api';

export default function PhoneAuthPage() {
  // ------------------- 쿼리 파라미터 -------------------
  const params = useLocalSearchParams<{ resetPin?: string; mode?: string }>();
  const isEditMode = params.mode === 'edit'; // 수정 모드인지 확인

  // ------------------- Zustand -------------------
  const setUserField = useSignupStore((s) => s.setUserField);

  const { user: authUser, setUserInfo } = useAuthStore(); // 현재 로그인된 사용자 정보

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
  const [isSending, setIsSending] = useState(false); // ✅ SMS 전송 중 상태
  const [isCodeSent, setIsCodeSent] = useState(false); // ✅ 인증번호 전송 완료 상태

  // 수정 모드일 때만 기존 사용자 정보 초기 설정
  useEffect(() => {
    if (isEditMode && authUser?.phoneNo) {
      setPhone(authUser.phoneNo);
    }
  }, [isEditMode, authUser]);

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
    } else if (isModalVisible && timeLeft === 0) {
      // 3분(180초) 만료 시 처리
      console.log('⏰ SMS 인증번호 시간 만료 (3분)');
      setErrorMessage('Time expired! Please request a new verification code.');
      setCode(''); // 입력된 코드 초기화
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

  // ------------------- 에러 메시지 번역 -------------------
  const translateErrorMessage = (koreanMessage: string): string => {
    // 한국어 에러 메시지를 영어로 변환
    const translations: Record<string, string> = {
      '인증번호가 일치하지 않습니다': 'Verification code does not match.',
      '인증번호가 만료되었습니다': 'Verification code has expired.',
      '인증번호가 올바르지 않습니다': 'Invalid verification code.',
      '인증 시간이 만료되었습니다': 'Verification time has expired.',
      '잘못된 인증번호입니다': 'Incorrect verification code.',
      '인증번호를 찾을 수 없습니다': 'Verification code not found.',
      'SMS 인증에 실패했습니다': 'SMS verification failed.',
      '서버 오류가 발생했습니다': 'Server error occurred.',
      '네트워크 오류가 발생했습니다': 'Network error occurred.',
    };

    // 완전 일치하는 번역이 있으면 사용
    if (translations[koreanMessage]) {
      return translations[koreanMessage];
    }

    // 부분 일치 검사 (더 구체적인 매칭)
    if (koreanMessage.includes('일치하지') || koreanMessage.includes('맞지 않습니다')) {
      return 'Verification code does not match.';
    }
    if (koreanMessage.includes('만료')) {
      return 'Verification code has expired.';
    }
    if (koreanMessage.includes('올바르지') || koreanMessage.includes('틀렸습니다')) {
      return 'Invalid verification code.';
    }
    if (koreanMessage.includes('찾을 수 없습니다')) {
      return 'Verification code not found.';
    }

    // 번역이 없으면 원본 메시지 반환 (이미 영어일 수도 있음)
    return koreanMessage;
  };

  // ------------------- API -------------------
  // SMS 인증번호 전송 함수 (새로운 API 사용)
  const sendSmsCode = async (isResend = false) => {
    if (isSending) return; // 중복 요청 방지

    setIsSending(true);
    setErrorMessage(''); // 이전 에러 메시지 초기화

    try {
      console.log('📱 SMS 인증번호 전송 시작:', { phone, isResend });

      // 네트워크 연결 확인
      const isConnected = await checkNetworkConnection();
      if (!isConnected) {
        setErrorMessage('Please check your network connection.');
        return;
      }

      // 새로운 SMS API 호출
      const res = await sendSms({ phoneNo: phone });
      console.log('📱 SMS 인증번호 전송 성공:', res);

      // 전송 성공 시 상태 업데이트
      setIsCodeSent(true);
      setIsModalVisible(true);
      setTimeLeft(180);
      if (isResend) setCode('');
      setErrorMessage(''); // 성공 시 에러 메시지 초기화
    } catch (error: any) {
      console.error('❌ SMS 인증번호 전송 실패 (상세 정보):', {
        error: error,
        message: error?.message,
        response: error?.response,
        status: error?.response?.status,
        data: error?.response?.data,
        code: error?.code,
      });

      // SMS 전송 에러 처리
      if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
        setErrorMessage('Please check your network connection.');
      } else if (error?.response?.status === 400) {
        setErrorMessage('Invalid phone number format.');
      } else if (error?.response?.status === 429) {
        setErrorMessage('Too many requests. Please try again later.');
      } else if (error?.response?.status === 500) {
        setErrorMessage('A server error occurred. Please try again later.');
      } else if (error?.message?.includes('timeout')) {
        setErrorMessage('Request timeout. Please try again.');
      } else {
        // 백엔드 에러 메시지가 있으면 사용, 없으면 기본 처리
        const errorMsg = error?.response?.data?.message || error?.message;
        if (errorMsg) {
          setErrorMessage(`SMS Error: ${errorMsg}`);
        } else {
          setErrorMessage(isResend ? 'SMS resend failed.' : 'SMS sending failed.');
        }
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (code.length !== 6) {
      setErrorMessage('Please enter a 6-digit verification code.');
      return;
    }

    // 시간 만료 체크
    if (timeLeft <= 0) {
      setErrorMessage('Time expired! Please request a new verification code.');
      return;
    }

    if (isLoading) return; // 중복 요청 방지

    setIsLoading(true);
    setErrorMessage(''); // 이전 에러 메시지 초기화

    try {
      console.log('📱 SMS 인증번호 검증 시작:', { phone, code });

      // 새로운 SMS 인증번호 검증 API 호출
      const res = await verifySms({
        phoneNo: phone,
        verificationCode: code,
      });

      console.log('📱 SMS 인증번호 검증 성공:', res);

      // 휴대폰 번호를 SignupStore에 저장
      setUserField('phoneNo', phone);

      // tempKey를 AuthStore에 저장 (API 응답에서 받은 값 사용)
      if (res.tempKey) {
        console.log('🔑 SMS 검증 성공 - tempKey 저장 전:', { 
          receivedTempKey: res.tempKey,
          tempKeyLength: res.tempKey.length,
          tempKeyType: res.tempKey.includes('-') ? 'UUID' : '기타'
        });
        useAuthStore.getState().setTempKey(res.tempKey);
        console.log('🔑 SMS 검증 성공 - tempKey 저장 후:', { 
          storedTempKey: useAuthStore.getState().tempKey,
          storageSuccess: useAuthStore.getState().tempKey === res.tempKey
        });
      } else {
        console.warn('SMS 검증 성공하였지만 tempKey가 없습니다:', res);
      }

        // 사용자 상태에 따라 알림 메시지 설정
        if (res.newUser) {
          setAlertMessage('Welcome! You are a new user. Let\'s start the onboarding process.');
          setIsNewUser(true);
        } else {
          setAlertMessage('You are an existing user. Please proceed with login.');
          setIsNewUser(false);
        }

      setAlertVisible(true);
      setIsModalVisible(false); // 모달 닫기
    } catch (error: any) {
      console.error('SMS 인증번호 검증 실패:', error);

      // SMS 검증 에러 처리 (더 명확한 메시지)
      if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
        setErrorMessage('Please check your network connection.');
      } else if (error?.response?.status === 400) {
        setErrorMessage('Invalid verification code format.');
      } else if (error?.response?.status === 404) {
        setErrorMessage('Verification code not found or expired.');
      } else if (error?.response?.status === 410) {
        setErrorMessage('Verification code has expired. Please request a new one.');  
      } else if (error?.response?.status === 422) {
        setErrorMessage('Incorrect verification code. Please check and try again.');
      } else if (error?.response?.status === 500) {
        setErrorMessage('Server error occurred. Please try again later.');
        } else {
          // 백엔드 에러 메시지가 있으면 영어로 변환해서 사용
          const errorMsg = error?.response?.data?.message || error?.message;
          if (errorMsg) {
            // 한국어 메시지를 영어로 변환
            const translatedMsg = translateErrorMessage(errorMsg);
            setErrorMessage(translatedMsg);
          } else {
            setErrorMessage('SMS verification failed. Please try again.');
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
        title={isEditMode ? "Update your phone number" : "Please enter your phone number."}
        subTitle="Required for identity verification."
        buttonText={isSending ? 'Sending SMS...' : 'Send Verification Code'}
        isButtonDisabled={phone.length !== 11 || errorMessage !== '' || isSending}
        onPress={() => sendSmsCode(false)}
      >
        <PhoneFormInput
          label="Phone Number"
          required
          value={phone}
          onChangeText={handlePhoneChange}
          errorMessage={errorMessage || undefined}
        />

        {/* ✅ 개발용 토글 */}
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
        {/* 휴대폰 번호와 타이머 */}
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-gray-800 body-md-bold">{phone}</Text>
          <Text className={`body-md-bold ${timeLeft <= 30 ? 'text-red-500' : 'text-blue-600'}`}>
            {formatTime(timeLeft)}
          </Text>
        </View>

        {/* 인증번호 입력 섹션 */}
        <View className="mb-3">
          <View className="flex-row items-center gap-2">
            <TextInput
              className={`flex-1 rounded-lg border p-3 text-black body-sm-medium ${
                errorMessage ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="6-digit verification code"
              placeholderTextColor="#9CA3AF"
              keyboardType="number-pad"
              maxLength={6}
              value={code}
              onChangeText={(text) => {
                setCode(text);
                setErrorMessage(''); // 입력 시 에러 메시지 초기화
              }}
            />
            <Button
              variant="secondary"
              size="sm"
              onPress={() => sendSmsCode(true)}
              disabled={timeLeft > 150 || isSending}
            >
              <Text className="body-sm-bold">{isSending ? 'Sending...' : 'Resend'}</Text>
            </Button>
          </View>

          {/* 에러 메시지 표시 */}
          {errorMessage && (
            <Text className="mt-2 text-red-500 body-sm-regular">{errorMessage}</Text>
          )}
        </View>

        <Button
          variant="primary"
          size="md"
          fullWidth
          disabled={code.length !== 6 || isLoading || timeLeft <= 0}
          onPress={handleVerifyOtp}
        >
          <Text className="text-white body-md-bold">
            {isLoading ? 'Verifying...' : timeLeft <= 0 ? 'Expired' : 'Next'}
          </Text>
        </Button>
      </ModalBottom>

        <AlertModal
        isVisible={alertVisible}
        onClose={() => setAlertVisible(false)}
        title="Notification"
        variant="single-confirm-btn"
        confirmText={isNewUser ? "Start Onboarding" : "Login"}
        onConfirm={async () => {
          setAlertVisible(false);
          if (params.resetPin === 'true') {
            // PIN 재설정 플로우
            router.push('/payment/VerificationPage?mode=reset');
          } else if (isEditMode) {
            // 회원정보 수정 API 호출
            try {
              const response = await updateUserInfo({
                phoneNo: phone,
              });
              
              console.log('휴대폰 번호 수정 성공:', response);
              
              // Zustand 상태 업데이트
              if (authUser) {
                setUserInfo({
                  ...authUser,
                  phoneNo: phone,
                });
              }
              
              router.back(); // 마이페이지로 돌아가기
            } catch (error: any) {
              console.error('휴대폰 번호 수정 실패:', error);
              
              // HTTP 상태 코드별 에러 처리
              if (error.response?.status === 409) {
                console.warn('Same phone number already registered');
                // 같은 번호인 경우에는 성공으로 처리
              }
              
              router.back(); // 에러가 발생해도 일단 돌아가기
            }
          } else if (isNewUser) {
            // 신규 사용자 → 온보딩 페이지로 이동하여 정식 회원가입 플로우 시작
            router.push('/common/OnboardingPage');
          } else {
            // 기존 사용자 → PIN 입력 페이지로 로그인
            router.push('/payment/VerificationPage?mode=login');
          }
        }}
      >
        <Text className="body-md">{alertMessage}</Text>
      </AlertModal>
    </>
  );
}
