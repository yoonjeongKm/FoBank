import { Stack } from 'expo-router';

export default function RecommendLayout() {
  return (
    <Stack>
      <Stack.Screen name="RecommendTab" options={{ headerShown: false }} />
    </Stack>
  );
}
