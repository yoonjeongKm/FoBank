import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';

export default function HomeMainPage() {
  return (
    <SafeAreaView className="h-full flex-1 bg-gray-50">
      <View className="h-full flex-1 items-center justify-center px-6">
        <TouchableOpacity onPress={() => router.push('../../test/TestPage')}>
          <Text>테스트 페이지</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
