import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';

import BlurButton from '@/features/shared/components/ui/button/BlurButton';

type DetailLayoutProps = {
  children: ReactNode; // ScrollView 안 컨텐츠
  buttonText: string; // 버튼 문구
  onPress: () => void; // 버튼 클릭 핸들러
  paddingBottom?: number; // ScrollView paddingBottom (기본 80)
};

export default function DetailLayout({
  children,
  buttonText,
  onPress,
  paddingBottom = 80,
}: DetailLayoutProps) {
  return (
    <View className="flex-1 bg-white pb-5">
      <ScrollView
        contentContainerStyle={{
          paddingBottom,
        }}
      >
        {children}
      </ScrollView>

      <BlurButton onPress={onPress}>
        <Text className="text-white body-md-bold">{buttonText}</Text>
      </BlurButton>
    </View>
  );
}
