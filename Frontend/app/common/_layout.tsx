import { Stack } from 'expo-router';

export default function CommonLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="LoadingPage"
        options={{
          headerShown: false,
          title: '로딩 화면',
        }}
      />
      <Stack.Screen
        name="CompletePage"
        options={{
          headerShown: false,
          title: '완료 화면',
        }}
      />
      <Stack.Screen
        name="OnboardingPage"
        options={{
          headerShown: false,
          title: '온보딩 화면',
        }}
      />
    </Stack>
  );
}
