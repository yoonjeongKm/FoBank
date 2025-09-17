import { Stack } from 'expo-router';

export default function AssetLayout() {
  return (
    <Stack>
      <Stack.Screen name="AssetMyCardPage" options={{ headerShown: true, title: '' }} />
      <Stack.Screen name="account/[id]" options={{ headerShown: true }} />
      <Stack.Screen name="card/[id]" options={{ headerShown: true }} />
    </Stack>
  );
}
