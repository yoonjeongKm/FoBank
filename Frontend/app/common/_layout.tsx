import { Stack } from 'expo-router';

export default function CommonLayout() {
  return (
    <Stack initialRouteName="LoadingPage">
      <Stack.Screen
        name="LoadingPage"
        options={{
          headerShown: false,
          title: '로딩 화면',
        }}
      />
    </Stack>
  );
}
