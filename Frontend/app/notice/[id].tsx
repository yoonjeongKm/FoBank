import { useLocalSearchParams } from 'expo-router';
import NoticeDetailPage from '@/features/notice/page/NoticeDetailPage';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NoticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <SafeAreaView className={'flex-1'} edges={['bottom']}>
      <NoticeDetailPage id={Number(id)} />
    </SafeAreaView>
  );
}
