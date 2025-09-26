import { Stack } from 'expo-router';

export default function CommonLayout() {
  return (
    <Stack initialRouteName="SplashPage">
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
        name="SplashPage"
        options={{
          headerShown: false,
          title: '스플래시 화면',
        }}
      />
      <Stack.Screen
        name="OnboardingPage"
        options={{
          headerShown: false,
          title: '온보딩 화면',
        }}
      />
      <Stack.Screen
        name="AssetLinkPage"
        options={{
          headerShown: false,
          title: '자산 연결 사작 화면',
        }}
      />
    </Stack>
  );
}
