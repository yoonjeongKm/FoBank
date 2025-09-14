import TabsTop from '@/features/shared/components/layout/tabs-bottom/TabsTop';
import { assetTabsScreen } from '@/config/tap-config';
import { SafeAreaView } from 'react-native-safe-area-context';

function RecommendMainPage() {
  return (
    <SafeAreaView className={'flex-1 bg-white'} edges={['top']}>
      <TabsTop tabsItems={assetTabsScreen} initialRouteName="Card" />
    </SafeAreaView>
  );
}

export default RecommendMainPage;
