import { Stack } from 'expo-router';
import RecommendTab from '@/app/tabs-bottom/recommend/RecommendTab';

export default function RecommendLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: '추천 홈 화면' }} />
      <Stack.Screen name="RecommendTab" options={{ headerShown: false }} />
    </Stack>
  );
}
