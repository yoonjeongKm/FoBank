import { useState, useEffect } from 'react';
import { Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import PhoneFormInput from '@/features/user/components/ui/PhoneFormInput';
import { Button } from '@/features/shared/components/ui/button/Button';

// import { sendOtpSms, verifyOtpSms } from '@/features/user/api/phone.api';
// TODO: API 연결 시 위 import 활성화

export default function PhoneAuthPage() {
  // ------------------- 상태 관리 -------------------
  const [phone, setPhone] = useState(''); // 휴대폰 번호
  const [isModalVisible, setIsModalVisible] = useState(false); // 인증번호 입력 모달 표시 여부
  const [code, setCode] = useState(''); // 인증번호 입력값
  const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지
  const [timeLeft, setTimeLeft] = useState(180); // 타이머 (초 단위, 기본 3분)

  // ------------------- 번호 검증 (11자리) -------------------
  const validatePhoneNumber = (phoneNumber: string) => {
    const cleanNumber = phoneNumber.replace(/[^0-9]/g, ''); // 숫자만 남김
    if (cleanNumber.length === 0) {
      setErrorMessage('');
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
    const cleanNumber = text.replace(/[^0-9]/g, '').slice(0, 11); // 숫자만, 최대 11자리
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

  // "MM:SS" 포맷
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ------------------- 화면 흐름 -------------------
  // 확인 버튼 → 모달 열기
  const handleSendOtp = async () => {
    try {
      // TODO: 실제 API 연결 시 사용
      // await sendOtpSms({ phoneNo: phone });

      setIsModalVisible(true); // 지금은 그냥 모달 열기
      setTimeLeft(180); // 타이머 초기화
      console.log('인증번호 발송 완료 (mock):', phone);
    } catch (error) {
      console.error('인증번호 발송 실패:', error);
      setErrorMessage('인증번호 발송에 실패했습니다.');
    }
  };

  // 재전송 버튼 → 타이머 리셋 + 코드 초기화
  const handleResend = async () => {
    try {
      // TODO: 실제 API 연결 시 사용
      // await sendOtpSms({ phoneNo: phone });

      setTimeLeft(180); // 타이머 3분으로 리셋
      setCode(''); // 입력창 초기화
      console.log('인증번호 재전송 완료 (mock):', phone);
    } catch (error) {
      console.error('재전송 실패:', error);
      setErrorMessage('인증번호 재전송에 실패했습니다.');
    }
  };

  // 다음 버튼 → 인증번호 6자리 입력되면 이동
  const handleVerifyOtp = async () => {
    try {
      // TODO: 실제 API 연결 시 사용
      // const res = await verifyOtpSms({ phoneNo: phone, verificationCode: code });
      // if (res.isCorrect) {
      if (code.length === 6) {
        // TODO: tempKey / isSignUp 값 활용
        console.log('인증 성공 (mock)');
        router.push('/payment/VerificationPage');
      } else {
        setErrorMessage('인증번호가 올바르지 않습니다.');
      }
    } catch (error) {
      console.error('인증 실패:', error);
      setErrorMessage('인증에 실패했습니다.');
    }
  };

  // ------------------- UI -------------------
  return (
    <>
      {/* 휴대폰 번호 입력 영역 */}
      <SignupLayout
        title="휴대폰 번호를 입력해주세요."
        subTitle="본인 인증을 위해 필요합니다."
        buttonText="확인"
        // 버튼 활성화 조건: 11자리 정확히 입력 + 에러 없음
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

      {/* 인증번호 입력 모달 */}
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
          disabled={code.length !== 6} // 인증번호 6자리 입력해야 활성화
          onPress={handleVerifyOtp}
        >
          <Text className="text-white body-md-bold">다음</Text>
        </Button>
      </ModalBottom>
    </>
  );
}
