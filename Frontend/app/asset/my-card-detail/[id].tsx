import { useLocalSearchParams } from 'expo-router';

import MyCardDetailPage from '@/features/asset/page/AssetMyCardDetailPage';

export default function MyCardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MyCardDetailPage cardNo={id || ''} />;
}
