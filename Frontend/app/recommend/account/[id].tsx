import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import AccountDetailPage from '@/features/recommend/page/AccountDetailPage';

export default function AccoutDetailScreen() {
  const { id } = useLocalSearchParams();

  return (
    <SafeAreaView className={'flex-1'} edges={['bottom']}>
      <AccountDetailPage acctPrdId={Number(id)} />
    </SafeAreaView>
  );
}
