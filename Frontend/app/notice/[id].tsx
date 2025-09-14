import { useLocalSearchParams } from 'expo-router';
import NoticeDetailPage from '@/features/notice/page/NoticeDetailPage';

export default function NoticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <NoticeDetailPage id={Number(id)} />;
}
