import { Stack } from 'expo-router';

export default function TestLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }} initialRouteName="TestPage">
      <Stack.Screen
        name="TestPage"
        options={{
          headerShown: false,
          title: '테스트 화면',
        }}
      />
    </Stack>
  );
}
