import { useLocalSearchParams } from 'expo-router';

import MyAccountDetailPage from '@/features/asset/page/AssetMyAccountDetailPage';

export default function MyAccountDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MyAccountDetailPage acctNo={id} />;
}
