import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from 'react-native';
import { router } from 'expo-router';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import React from 'react';

export default function AssetMainPage() {
  return (
    <SafeAreaView className={'flex-1 bg-white'}>
      <MainHeader
        mainTitle={<Text className={'title-xl-bold'}>Assets</Text>}
        onPress={() => router.push('../../test/TestPage')}
      />
    </SafeAreaView>
  );
}
