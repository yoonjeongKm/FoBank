import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useEffect } from 'react';
import FoFoPng from '@/features/shared/components/ui/FoFo/FoFo';
import { useAuthStore } from '@/features/shared/store/authStore';

export default function SplashPage() {
  const { accessToken, isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (accessToken && isAuthenticated && user) {
        // ✅ 이미 로그인 완료 상태 → 홈 화면으로
        console.log('✅ 로그인 유지됨 → 홈으로 이동', { accessToken, user });
        router.replace('/');
      } else if (accessToken && isAuthenticated && !user) {
        // ✅ 토큰은 있는데 유저 정보가 없음 → PIN 입력 필요
        console.log('🔑 토큰 있음 but user 없음 → PIN 입력 화면 이동', {
          accessToken,
          isAuthenticated,
          user,
        });
        router.replace('/user/PhoneAuthPage');
      } else {
        // ✅ 아무것도 없음 → 휴대폰 인증부터
        console.log('🚨 토큰 없음 → 휴대폰 인증으로 이동');
        router.replace('/user/PhoneAuthPage');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [accessToken, isAuthenticated, user]);

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-white">
      <View className="flex-1 items-center justify-center">
        <FoFoPng />
      </View>
    </SafeAreaView>
  );
}
