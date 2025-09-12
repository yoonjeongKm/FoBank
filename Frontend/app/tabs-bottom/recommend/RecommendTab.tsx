// app/tabs-bottom/recommend/RecommendTab.tsx
import TabsTop from '@/features/shared/components/layout/TabsTop';
import { assetTabsScreen } from '@/config/tap-config';
import { SafeAreaView } from 'react-native-safe-area-context';

function RecommendTab() {
  return (
    <SafeAreaView className={'flex-1 bg-white'}>
      <TabsTop tabsItems={assetTabsScreen} initialRouteName="Card" />
    </SafeAreaView>
  );
}

export default RecommendTab;
