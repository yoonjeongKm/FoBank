import { Stack } from 'expo-router';

export default function RecommendLayout() {
  return (
    <Stack>
      <Stack.Screen name="RecommendPage" options={{ headerShown: false }} />
    </Stack>
  );
}
