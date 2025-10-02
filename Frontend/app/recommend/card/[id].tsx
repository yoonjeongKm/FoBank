import { useLocalSearchParams } from 'expo-router';
import CardDetailPage from '@/features/recommend/page/CardDetailPage';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams();

  return (
    <SafeAreaView className={'flex-1'} edges={['bottom']}>
      <CardDetailPage cardUniqueNo={String(id)} />
    </SafeAreaView>
  );
}
