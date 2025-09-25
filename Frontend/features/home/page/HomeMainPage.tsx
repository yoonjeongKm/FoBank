// src/features/home/page/HomeMainPage.tsx
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Text,
  View,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import MainLogoImage from '@/assets/png/MainLogo.png';
import { useAuthStore } from '@/features/shared/store/authStore';
import { loginPin, logout } from '@/features/user/api/auth.api';
import { mockVerify } from '@/features/user/api/phone.api';

export default function HomeMainPage() {
  const { user, isAuthenticated, accessToken, refreshToken, tempKey, setTempKey } = useAuthStore();

  const [phone, setPhone] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // ------------------- 1. 휴대폰 번호 인증 -------------------
  const handlePhoneAuth = async () => {
    try {
      setLoading(true);
      setErrorMessage('');
      const res = await mockVerify(phone);
      setTempKey(res.tempKey);
      console.log('✅ tempKey 발급 완료:', res.tempKey);
    } catch (err) {
      console.error('휴대폰 인증 실패:', err);
      setErrorMessage('휴대폰 인증에 실패했습니다.');
      setTempKey(null); // 인증 실패 시 초기화
    } finally {
      setLoading(false);
    }
  };

  // ------------------- 2. PIN 로그인 -------------------
  const handlePinLogin = async () => {
    try {
      if (!tempKey) {
        setErrorMessage('tempKey가 없습니다. 먼저 휴대폰 인증을 진행해주세요.');
        return;
      }
      setLoading(true);
      setErrorMessage('');

      const body = { pinCode, tempKey };
      const res = await loginPin(body);

      console.log('로그인 성공 ✅', res);
      Alert.alert('로그인 성공', `환영합니다 ${res.data.user?.fullNm ?? '사용자'}님!`);
    } catch (err: any) {
      console.error('PIN 로그인 실패 ❌', err);
      setErrorMessage(err.response?.data?.message || 'PIN 로그인 실패');
      // ❌ 여기서는 tempKey 유지 → 다시 PIN 입력 가능
      setPinCode('');
    } finally {
      setLoading(false);
    }
  };

  // ------------------- 3. 로그아웃 -------------------
  const handleLogout = async () => {
    const { accessToken } = useAuthStore.getState();
    console.log('🟢 logout 직전 accessToken:', accessToken);
    try {
      setLoading(true);
      const res = await logout();
      console.log('로그아웃 성공 ✅', res);
      Alert.alert('로그아웃 완료', '다시 로그인해주세요.');

      // 로그아웃 시 전체 초기화
      setTempKey(null);
      setPinCode('');
      setPhone('');
      setErrorMessage('');
    } catch (err) {
      console.error('로그아웃 실패 ❌', err);
      Alert.alert('로그아웃 실패', '네트워크 오류 또는 이미 로그아웃된 상태입니다.');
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
        {/* 단계별 화면 */}
        {!isAuthenticated && !tempKey && (
          // 1단계: 휴대폰 번호 인증
          <View className="w-full space-y-4">
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="휴대폰 번호 입력"
              keyboardType="number-pad"
              maxLength={11}
              className="w-full rounded-lg border border-gray-300 px-4 py-2"
            />
            <TouchableOpacity
              onPress={handlePhoneAuth}
              className="rounded-lg bg-green-500 px-4 py-2"
              disabled={loading || phone.length !== 11}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-center font-semibold text-white">휴대폰 인증하기</Text>
              )}
            </TouchableOpacity>
            {errorMessage !== '' && <Text className="text-red-500">{errorMessage}</Text>}
          </View>
        )}

        {!isAuthenticated && tempKey && (
          // 2단계: PIN 입력
          <View className="w-full space-y-4">
            <TextInput
              value={pinCode}
              onChangeText={setPinCode}
              placeholder="Enter 6-digit PIN"
              secureTextEntry
              keyboardType="number-pad"
              maxLength={6}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-center"
            />

            {/* PIN 로그인 버튼 */}
            <TouchableOpacity
              onPress={handlePinLogin}
              className="rounded-lg bg-blue-500 px-4 py-2"
              disabled={loading || pinCode.length !== 6}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-center font-semibold text-white">Login with PIN</Text>
              )}
            </TouchableOpacity>

            {/* 뒤로가기 버튼 (휴대폰 인증 다시) */}
            <TouchableOpacity
              onPress={() => {
                setTempKey(null);
                setPinCode('');
                setErrorMessage('');
              }}
              className="rounded-lg bg-gray-400 px-4 py-2"
              disabled={loading}
            >
              <Text className="text-center font-semibold text-white">Back to Phone Auth</Text>
            </TouchableOpacity>

            {errorMessage !== '' && <Text className="text-red-500">{errorMessage}</Text>}
          </View>
        )}

        {isAuthenticated && user && (
          // 3단계: 로그인 완료 → 유저 정보 표시 + 로그아웃 버튼
          <View className="items-center space-y-4">
            <Text className="text-xl font-bold">✅ 로그인 상태</Text>
            <Text>이메일: {user.email}</Text>
            <Text>이름: {user.fullNm}</Text>
            <Text>언어: {user.preferredLang}</Text>
            <Text>주계좌 ID: {user.primaryAcctId ?? '없음'}</Text>
            <Text>주카드 ID: {user.primaryCardId ?? '없음'}</Text>
            <Text className="mt-2 text-xs text-gray-500">AccessToken: {accessToken}</Text>
            <Text className="mt-2 text-xs text-gray-500">RefreshToken: {refreshToken}</Text>

            {/* 로그아웃 버튼 */}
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
        )}
      </View>
    </SafeAreaView>
  );
}
