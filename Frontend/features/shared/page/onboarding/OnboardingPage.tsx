import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useEffect } from 'react';
import FoFoPng from '@/features/shared/components/ui/FoFo/FoFo';

export default function OnboardingPage() {
  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/user/PhoneAuthPage');
    }, 2000); // 온보딩 페이지 2초 보인 후 핸드폰 인증 화면으로 이동

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-white">
      <View className="flex-1 items-center justify-center">
        <FoFoPng />
      </View>
    </SafeAreaView>
  );
}
