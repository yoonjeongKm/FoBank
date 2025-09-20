import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import SignupLayout from '@/features/user/components/layout/SignupLayout';

// 핸드폰 인증 화면
export default function PhoneAuthPage() {
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleNext = () => {
    if (phoneNumber.length >= 10) {
      // 여기서 실제 인증 로직을 구현할 수 있습니다
      router.push('/');
    }
  };

  return (
    <SignupLayout
      title="휴대폰 번호를 입력해주세요."
      subTitle="본인 인증을 위해 필요합니다."
      buttonText="확인"
      url="/common/VerificationScreen"
    >
      {/* 입력 필드 */}
      <View className="mt-6 w-full">
        <TextInput
          className="rounded-lg border border-gray-300 p-3 text-base"
          placeholder="휴대폰 번호 입력"
          keyboardType="phone-pad"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
        />
      </View>
    </SignupLayout>
  );
}
