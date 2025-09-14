import { Stack } from 'expo-router';

export default function NoticeLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="[id]"
        options={{
          headerShown: false,
          title: '[id] 화면',
        }}
      />
    </Stack>
  );
}
