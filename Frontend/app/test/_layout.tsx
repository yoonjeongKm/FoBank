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
      <Stack.Screen
        name="TestLoginPage"
        options={{
          title: '로그인 테스트 화면',
        }}
      />
    </Stack>
  );
}
