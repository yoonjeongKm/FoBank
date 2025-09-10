import { Stack } from 'expo-router';

export default function RecommendLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="RecommendTab" options={{ headerShown: false }} />
    </Stack>
  );
}
