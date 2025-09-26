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

  const handleSubmit = async () => {
    try {
      const { tempKey } = useAuthStore.getState(); // 현재 상태에서 tempKey 확인

      if (!tempKey) {
        Alert.alert('알림', '휴대폰 인증을 먼저 진행해주세요.');
        router.replace('/user/PhoneAuthPage');
        return;
      }

      // loginPin API 요청 - pinCode만 전달
      const res = await loginPin(pin);

      console.log('로그인 성공', res);

      // 로그인 성공 후 원하는 화면으로 이동
      router.replace('/(tabs)/asset/AssetPage');
    } catch (error: any) {
      console.error('로그인 실패 ❌', error);
      // 백엔드 응답 메시지만 표시
      const errorMessage = error.response?.data?.message || '로그인에 실패했습니다.';
      Alert.alert('로그인 실패', errorMessage);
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
