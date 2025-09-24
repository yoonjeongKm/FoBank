import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useEffect } from 'react';
import FoFoPng from '@/features/shared/components/ui/FoFo/FoFo';
import { useAuthStore } from '@/features/shared/store/authStore';

export default function SplashPage() {
  const { accessToken, isAuthenticated } = useAuthStore(); // 현재 토큰이 있는지 가져오기

  useEffect(() => {
    const timer = setTimeout(() => {
      if (accessToken && isAuthenticated) {
        // 토큰이 있으면 비밀번호 입력 화면으로 이동
        console.log('비밀번호', accessToken);
        router.push('/payment/VerificationPage');
      } else {
        // 토큰이 없으면 휴대폰 번호 인증 화면으로 이동
        console.log('휴대폰 인증', accessToken);
        router.push('/user/PhoneAuthPage');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [accessToken, isAuthenticated]);

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-white">
      <View className="flex-1 items-center justify-center">
        <FoFoPng />
      </View>
    </SafeAreaView>
  );
}
