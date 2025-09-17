import { Stack } from 'expo-router';

export default function AssetLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="AssetMyCardPage"
        options={{
          headerShown: false,
          title: '내 카드 화면',
        }}
      />
    </Stack>
  );
}
