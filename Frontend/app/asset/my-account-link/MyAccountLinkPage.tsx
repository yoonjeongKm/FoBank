import { useLocalSearchParams } from 'expo-router';

import AssetMyAccountLinkPage from '@/features/asset/page/AssetMyAccountLinkPage';
import { useOverrideBackNavigation } from '@/features/shared/utils/useOverrideBackNavi';

export default function MyAccountLinkScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();

  useOverrideBackNavigation('/(tabs)/asset/AssetPage', from === 'tabs');

  return <AssetMyAccountLinkPage />;
}
