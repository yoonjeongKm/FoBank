import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import FoFoPng from '@/features/shared/components/ui/FoFo/FoFo';
import { useAuthStore } from '@/features/shared/store/authStore';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SplashPage() {
  const { accessToken, isAuthenticated, user, clearAuth } = useAuthStore();
  const [showAccountLockedModal, setShowAccountLockedModal] = useState(false);

  useEffect(() => {
    const checkAuthAndNavigate = async () => {
      // 계정 잠김 상태 확인
      const isAccountLocked = await AsyncStorage.getItem('accountLocked');
      if (isAccountLocked === 'true') {
        console.log('🔒 계정이 잠긴 상태입니다');
        setShowAccountLockedModal(true);
        return;
      }

      try {
        // 만료 토큰이면 클리어
        if (accessToken) {
          const decoded: { exp: number } = jwtDecode(accessToken);
          const now = Math.floor(Date.now() / 1000);
          if (decoded.exp < now) {
            console.log('⚠️ AccessToken 만료 또는 유효하지 않음 → 인증 초기화');
            await clearAuth();
          }
        }
      } catch (_e) {
        // decode 실패 시 안전하게 초기화
        if (accessToken) {
          console.log('🚨 AccessToken 디코드 실패 → 인증 초기화');
          await clearAuth();
        }
      }

      if (accessToken && isAuthenticated && user) {
        console.log('✅ 유효한 AccessToken 존재 → 홈으로 이동');
        router.replace('/');
      } else {
        console.log('🚨 AccessToken 없음 → 핸드폰 인증으로 이동');
        router.replace('/user/PhoneAuthPage');
      }
    };

    const timer = setTimeout(checkAuthAndNavigate, 500);
    return () => clearTimeout(timer);
  }, [accessToken, isAuthenticated, user, clearAuth]);

  const handleAccountLockedConfirm = async () => {
    setShowAccountLockedModal(false);
    // 계정 잠김 상태 해제
    await AsyncStorage.removeItem('accountLocked');
    console.log('🔓 계정 잠김 상태 해제 → 핸드폰 인증으로 이동');
    router.replace('/user/PhoneAuthPage?resetPin=true');
  };

  const handleAccountLockedClose = () => {
    setShowAccountLockedModal(false);
  };

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-white">
      <View className="flex-1 items-center justify-center">
        <FoFoPng />
      </View>

      {/* 계정 잠김 알림 모달 */}
      <AlertModal
        isVisible={showAccountLockedModal}
        onClose={handleAccountLockedClose}
        title="계정이 잠겼습니다"
        variant="single-confirm-btn"
        confirmText="PIN 재설정하기"
        onConfirm={handleAccountLockedConfirm}
      >
        <Text className="body-md-regular text-gray-700">
          PIN 번호를 5번 이상 잘못 입력하여 계정이 잠겼습니다.{'\n'}
          본인 인증을 통해 PIN을 재설정하세요.
        </Text>
      </AlertModal>
    </SafeAreaView>
  );
}
