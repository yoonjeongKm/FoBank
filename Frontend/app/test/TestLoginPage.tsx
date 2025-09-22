// src/features/user/pages/TestLoginPage.tsx
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, TextInput, Alert } from 'react-native';
import { Button } from '@/features/shared/components/ui/button/Button';
import { loginPin } from '@/features/user/api/auth.api';
import { router } from 'expo-router';
import { useAuthStore } from '@/features/shared/store/authStore'; // Zustand 스토어 import

export default function TestLoginPage() {
  const [pin, setPin] = useState('');
  const { tempKey } = useAuthStore(); // PhoneAuthPage에서 저장한 tempKey 가져오기

  const handleSubmit = async () => {
    try {
      if (!tempKey) {
        Alert.alert('오류', 'tempKey가 없습니다. 휴대폰 인증을 먼저 진행해주세요.');
        return;
      }

      // loginPin API 요청
      const res = await loginPin({
        pinCode: pin,
        tempKey,
      });

      console.log('로그인 성공', res);

      Alert.alert('로그인 성공', `환영합니다 ${res.data.user?.fullNm ?? '사용자'}님!`);

      // TODO: 로그인 성공 후 원하는 화면으로 이동
      router.replace('/(tabs)/asset/AssetPage');
    } catch (error: any) {
      console.error('로그인 실패 ❌', error);
      Alert.alert('로그인 실패', error.response?.data?.message || '다시 시도해주세요.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-6 py-10">
      <Text className="mb-4 text-xl font-bold">PIN 번호 입력</Text>

      {/* PIN 입력창 */}
      <TextInput
        className="rounded-md border border-gray-300 p-3 text-center text-lg tracking-widest"
        placeholder="PIN 번호 6자리"
        keyboardType="number-pad"
        maxLength={6}
        value={pin}
        onChangeText={setPin}
      />

      {/* 확인 버튼 */}
      <View className="mt-6">
        <Button
          variant="primary"
          size="md"
          fullWidth
          disabled={pin.length !== 6}
          onPress={handleSubmit}
        >
          <Text className="text-white body-md-bold">로그인</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
