import TabsTop from '@/features/shared/components/layout/tabs-top/TabsTop';
import { assetTabsScreen } from '@/config/tap-config';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from 'react-native';
import { router } from 'expo-router';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import React from 'react';

function RecommendMainPage() {
  return (
    <SafeAreaView className={'flex-1 bg-white'} edges={['top']}>
      <MainHeader
        mainTitle={<Text className={'title-xl-bold'}>Recommed</Text>}
        onPress={() => router.push('../../test/TestPage')}
      />
      <TabsTop tabsItems={assetTabsScreen} initialRouteName="Card" />
    </SafeAreaView>
  );
}

export default RecommendMainPage;
