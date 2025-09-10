import { SafeAreaView } from 'react-native-safe-area-context';
import RecommendTab from '@/app/tabs-bottom/recommend/RecommendTab';

export default function RecommendScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <RecommendTab />
    </SafeAreaView>
  );
}
