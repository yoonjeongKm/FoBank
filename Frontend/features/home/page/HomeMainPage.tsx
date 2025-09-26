import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import MainLogoImage from '@/assets/png/MainLogo.png';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import { useAuthStore } from '@/features/shared/store/authStore';
import { logout } from '@/features/user/api/auth.api';

export default function HomeMainPage() {
  const { user, isAuthenticated, accessToken, refreshToken, setTempKey } = useAuthStore();

  const [loading, setLoading] = useState(false);

  // ✅ Zustand 값 로깅
  useEffect(() => {
    console.log('🟢 Zustand 상태 확인:');
    console.log('isAuthenticated:', isAuthenticated);
    console.log('user:', user);
    console.log('주계좌 ID:', user?.primaryAcctId);
    console.log('주카드 ID:', user?.primaryCardId);
    console.log('accessToken:', accessToken);
    console.log('refreshToken:', refreshToken);
  }, [isAuthenticated, user, accessToken, refreshToken]);

  // ------------------- 로그아웃 -------------------
  const handleLogout = async () => {
    const { accessToken } = useAuthStore.getState();
    console.log('🟢 logout 직전 accessToken:', accessToken);
    try {
      setLoading(true);
      const res = await logout();
      console.log('로그아웃 성공 ✅', res);

      // ✅ 초기화
      setTempKey('');

      // ✅ 스플래시 화면으로 이동
      router.replace('/common/SplashPage');
    } catch (err) {
      console.error('로그아웃 실패 ❌', err);
      // 하드코딩된 로그아웃 실패 메시지 제거
      // 실패해도 클라이언트는 초기화되므로 스플래시로 이동
      router.replace('/common/SplashPage');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="h-full flex-1 bg-gray-50">
      <MainHeader
        mainTitle={<Image source={MainLogoImage} />}
        onPress={() => router.push('/test/TestPage')}
      />

      <View className="h-full flex-1 items-center justify-center space-y-6 px-6">
        {isAuthenticated && user ? (
          <View className="items-center space-y-4">
            <Text className="text-xl font-bold">✅ 로그인 상태</Text>
            <Text>이메일: {user.email}</Text>
            <Text>이름: {user.fullNm}</Text>
            <Text>언어: {user.preferredLang}</Text>
            <Text>주계좌 ID: {user.primaryAcctId ?? '없음'}</Text>
            <Text>주카드 ID: {user.primaryCardId ?? '없음'}</Text>
            <Text className="mt-2 text-xs text-gray-500">AccessToken: {accessToken}</Text>
            <Text className="mt-2 text-xs text-gray-500">RefreshToken: {refreshToken}</Text>
          </View>
        ) : (
          <Text className="text-lg font-semibold text-gray-600">로그인이 필요합니다.</Text>
        )}

        {/* 로그아웃 버튼은 항상 노출 */}
        <TouchableOpacity
          onPress={handleLogout}
          className="mt-4 rounded-lg bg-red-500 px-4 py-2"
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-center font-semibold text-white">로그아웃</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
