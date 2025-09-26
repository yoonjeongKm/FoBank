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

  // ------------------- 네트워크 연결 확인 -------------------
  const checkNetworkConnection = async () => {
    try {
      // 간단한 네트워크 연결 테스트
      const response = await fetch('https://www.google.com', { 
        method: 'HEAD',
        timeout: 5000 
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
        setErrorMessage('네트워크 연결을 확인해주세요.');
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
        setErrorMessage('네트워크 연결을 확인해주세요.');
      } else if (error?.response?.status === 403) {
        setErrorMessage('서버 접근이 거부되었습니다.');
      } else if (error?.response?.status === 500) {
        setErrorMessage('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      } else if (error?.message?.includes('timeout')) {
        setErrorMessage('요청 시간이 초과되었습니다. 다시 시도해주세요.');
      } else {
        // 백엔드 에러 메시지가 있으면 사용, 없으면 기본 처리
        const errorMsg = error?.response?.data?.message || error?.message;
        if (errorMsg) {
          setErrorMessage(errorMsg);
        } else {
          // API가 완성되지 않은 상태에서만 임시 메시지
          setErrorMessage(isResend ? '재전송에 실패했습니다.' : '인증 요청에 실패했습니다.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (code.length !== 6) {
      setErrorMessage('인증번호는 6자리로 입력해주세요.');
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
        verificationCode: code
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
        setAlertMessage('신규 회원입니다. 회원가입을 진행해주세요.');
        setIsNewUser(true);
      } else {
        setAlertMessage('기존 회원입니다. 로그인을 진행해주세요.');
        setIsNewUser(false);
      }
      
      setAlertVisible(true);
      setIsModalVisible(false); // 모달 닫기
      
    } catch (error: any) {
      console.error('❌ iOS 인증번호 검증 실패:', error);
      
      // iOS 특화 에러 처리
      if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
        setErrorMessage('네트워크 연결을 확인해주세요.');
      } else if (error?.response?.status === 400) {
        setErrorMessage('인증번호가 올바르지 않습니다.');
      } else if (error?.response?.status === 403) {
        setErrorMessage('인증 시간이 만료되었습니다. 다시 요청해주세요.');
      } else if (error?.response?.status === 500) {
        setErrorMessage('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      } else {
        // 백엔드 에러 메시지가 있으면 사용, 없으면 기본 처리
        const errorMsg = error?.response?.data?.message || error?.message;
        if (errorMsg) {
          setErrorMessage(errorMsg);
        } else {
          setErrorMessage('인증번호 검증에 실패했습니다.');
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
        title="휴대폰 번호를 입력해주세요."
        subTitle="본인 인증을 위해 필요합니다."
        buttonText={isLoading ? "인증 요청 중..." : "확인"}
        isButtonDisabled={phone.length !== 11 || errorMessage !== '' || isLoading}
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
            disabled={timeLeft > 150 || isLoading}
          >
            <Text className="body-sm-bold">{isLoading ? "전송 중..." : "재전송"}</Text>
          </Button>
        </View>

        <Button
          variant="primary"
          size="md"
          fullWidth
          disabled={code.length !== 6 || isLoading}
          onPress={handleVerifyOtp}
        >
          <Text className="text-white body-md-bold">
            {isLoading ? "검증 중..." : "다음"}
          </Text>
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
