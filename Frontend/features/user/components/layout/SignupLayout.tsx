import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button } from '@/features/shared/components/ui/button/Button';
import type { ReactNode } from 'react';

interface SignupLayoutProps {
  title: string;
  subTitle?: string;
  buttonText: string;
  url?: string; // 버튼 누를 때 이동할 경로
  children?: ReactNode; // 각 스텝의 입력/폼 UI
}

export default function SignupLayout({
  title,
  subTitle,
  buttonText,
  url,
  children,
}: SignupLayoutProps) {
  return (
    <SafeAreaView className="flex-1 bg-white px-7 py-10">
      <View className="flex-1">
        {/* 타이틀 */}
        <View>
          <Text className="title-xl-bold">{title}</Text>
          {subTitle && <Text className="pt-2 text-customGray1 body-sm-medium">{subTitle}</Text>}
        </View>

        {/* 입력창 */}
        <View className="mt-3">{children}</View>
      </View>

      {/* 하단 버튼 */}
      <View className="mt-6">
        <Button
          variant="primary"
          size="md"
          fullWidth
          onPress={() => {
            if (url) router.push('/');
          }}
        >
          <Text className="text-white body-md-bold">{buttonText}</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
