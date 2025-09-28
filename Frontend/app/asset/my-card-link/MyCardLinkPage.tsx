import { useLocalSearchParams } from 'expo-router';

import { useOverrideBackNavigation } from '@/features/shared/utils/useOverrideBackNavi';
import AssetMyCardLinkPage from '@/features/asset/page/AssetMyCardLinkPage';

export default function MyCardLinkScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();

  useOverrideBackNavigation('/(tabs)/mypage/MyPage', from === 'tabs');

  return <AssetMyCardLinkPage />;
}
