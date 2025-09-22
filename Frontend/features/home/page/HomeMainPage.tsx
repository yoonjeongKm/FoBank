// src/features/home/page/HomeMainPage.tsx
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, View, TouchableOpacity, Image, ActivityIndicator, TextInput } from 'react-native';
import { router } from 'expo-router';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import MainLogoImage from '@/assets/png/MainLogo.png';
import { useAuthStore } from '@/features/shared/store/authStore'; // zustand 스토어
import { loginPin } from '@/features/user/api/auth.api'; // 로그인 API

export default function HomeMainPage() {
  const { user, isAuthenticated, accessToken } = useAuthStore();

  // 입력 상태 관리
  const [pinCode, setPinCode] = useState('');
  const [tempKey, setTempKey] = useState('');
  const [loading, setLoading] = useState(false);

  // 로그인 버튼 클릭 시 실행
  const handleLogin = async () => {
    try {
      setLoading(true);

      const body = { pinCode, tempKey }; // 입력값으로 body 구성
      const res = await loginPin(body);

      console.log('로그인 성공 응답:', res);
    } catch (err) {
      console.error('로그인 실패:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="h-full flex-1 bg-gray-50">
      {/* 메인 헤더 */}
      <MainHeader
        mainTitle={<Image source={MainLogoImage} />}
        onPress={() => router.push('/test/TestPage')}
      />

      {/* 본문 */}
      <View className="h-full flex-1 items-center justify-center space-y-6 px-6">
        {/* 테스트 페이지 이동 버튼 */}
        <TouchableOpacity onPress={() => router.push('/test/TestPage')} className="mb-6">
          <Text className="text-lg font-semibold">테스트 페이지</Text>
        </TouchableOpacity>

        {/* 로그인 폼 (로그인 안했을 때만 표시) */}
        {!isAuthenticated && (
          <View className="w-full space-y-4">
            {/* PIN Code 입력 */}
            <TextInput
              value={pinCode}
              onChangeText={setPinCode}
              placeholder="PIN Code 입력"
              secureTextEntry
              className="w-full rounded-lg border border-gray-300 px-4 py-2"
            />

            {/* TempKey 입력 */}
            <TextInput
              value={tempKey}
              onChangeText={setTempKey}
              placeholder="Temp Key 입력"
              className="w-full rounded-lg border border-gray-300 px-4 py-2"
            />

            {/* 로그인 버튼 */}
            <TouchableOpacity
              onPress={handleLogin}
              className="rounded-lg bg-blue-500 px-4 py-2"
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-center font-semibold text-white">로그인하기</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* 로그인 여부 & 사용자 정보 표시 */}
        {isAuthenticated && user ? (
          <View className="items-center space-y-2">
            <Text className="text-xl font-bold">✅ 로그인 상태</Text>
            <Text>이메일: {user.email}</Text>
            <Text>이름: {user.fullNm}</Text>
            <Text>언어: {user.preferredLang}</Text>
            <Text>주계좌 ID: {user.primaryAcctId ?? '없음'}</Text>
            <Text>주카드 ID: {user.primaryCardId ?? '없음'}</Text>
            <Text className="mt-2 text-xs text-gray-500">
              AccessToken: {accessToken?.slice(0, 20)}...
            </Text>
          </View>
        ) : (
          <Text className="text-red-500">로그인하지 않았습니다 ❌</Text>
        )}
      </View>
    </SafeAreaView>
  );
}
