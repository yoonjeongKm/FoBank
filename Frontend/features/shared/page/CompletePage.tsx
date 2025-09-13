import { Text, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import React from 'react';
import { colors } from '@/constants/colors';
import { CompletePageProps } from '@/features/shared/type/colplete-interface';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CompletePage({ content }: CompletePageProps) {
  return (
    <SafeAreaView className="flex-1 bg-white px-2 py-6">
      {/* 상단 텍스트 영역 */}
      <View className="items-start p-4">
        <Text className="title-xl-bold">{content}</Text>
      </View>

      {/* 중앙 컴포넌트 영역 */}
      <View className="flex-1 items-center justify-center">
        <FontAwesome name="check-circle" size={100} color={colors.primaryBlue1} />
      </View>
    </SafeAreaView>
  );
}
