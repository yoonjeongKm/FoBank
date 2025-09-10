import TabsTop from '@/components/common/TabsTop';
import { assetTabsScreen } from '@/config/tap-config';

function RecommendTab() {
  return <TabsTop tabsItems={assetTabsScreen} initialRouteName="Card" />;
}
export default RecommendTab;
