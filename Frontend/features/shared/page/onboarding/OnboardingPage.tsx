import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/features/shared/components/ui/button/Button';
import { router } from 'expo-router'; // ✅ 페이지 이동을 위해 import

export default function OnboardingPage() {
  return (
    <SafeAreaView className="flex-1 bg-white px-6 py-10">
      {/* 본문 영역 */}
      <View className="flex-1">
        {/* 타이틀 */}
        <Text className="leading-snug display-xxl-bold">한국 금융 생활{'\n'}FoBank 하나로</Text>

        {/* 서브타이틀 */}
        <Text className="mt-4 leading-relaxed text-customGray1 title-lg-medium">
          외국인도 쉽게 쓰는 뱅킹 앱{'\n'}
          <Text className="text-primaryBlue1">계좌 · 송금 · 환율 · 카드 관리</Text>까지
        </Text>
      </View>

      {/* 하단 버튼 */}
      <View className="mt-auto">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onPress={() => {
            router.push('/user/LanguageSelectPage'); // 서비스 언어 선택 페이지로 이동
          }}
        >
          <Text className="text-white body-md-bold">시작하기</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
