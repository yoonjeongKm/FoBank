import React from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { assetTabsScreen } from '@/config/tap-config';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import TabsTop from '@/features/shared/components/layout/tabs-top/TabsTop';

function RecommendMainPage() {
  return (
    <SafeAreaView className={'flex-1 bg-white'} edges={['top']}>
      <MainHeader mainTitle={<Text className={'title-xl-bold'}>Recommendation</Text>} />
      <TabsTop tabsItems={assetTabsScreen} initialRouteName="Card" />
    </SafeAreaView>
  );
}

export default RecommendMainPage;
