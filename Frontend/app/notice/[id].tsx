import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import NoticeDetailPage from '@/features/notice/page/NoticeDetailPage';

export default function NoticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <SafeAreaView className={'flex-1'} edges={['bottom']}>
      <NoticeDetailPage id={Number(id)} />
    </SafeAreaView>
  );
}
