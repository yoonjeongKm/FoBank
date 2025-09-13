import { Stack } from 'expo-router';

export default function TestLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }} initialRouteName="TestPage">
      <Stack.Screen
        name="TestPage"
        options={{
          title: '테스트 화면',
        }}
      />
    </Stack>
  );
}
