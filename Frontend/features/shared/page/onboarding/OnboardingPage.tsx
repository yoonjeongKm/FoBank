import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/features/shared/components/ui/button/Button';
import { router } from 'expo-router'; // ✅ 페이지 이동을 위해 import

export default function OnboardingPage() {
  return (
    <SafeAreaView className="flex-1 bg-white px-6 py-10">
      {/* Main content area */}
      <View className="flex-1">
        {/* Title */}
        <Text className="leading-snug display-xxl-bold">FoBank,{'\n'}Banking Made Easy</Text>

        {/* Subtitle */}
        <Text className="mt-4 leading-relaxed text-customGray1 title-lg-medium">
          Banking Made Simple{'\n'}For Everyone, Everywhere{'\n'}
          <Text className="text-primaryBlue1">Accounts · Transfers · Cards</Text>
        </Text>
      </View>

      {/* Bottom button */}
      <View className="mt-auto">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onPress={() => {
            router.push('/user/LanguageSelectPage'); // Navigate to service language selection page
          }}
        >
          <Text className="text-white body-md-bold">Get Started</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
