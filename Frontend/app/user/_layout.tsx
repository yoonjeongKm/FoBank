import { Stack } from 'expo-router';

export default function CommonLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="PhoneAuthPage"
        options={{
          headerShown: false,
          title: '핸드폰 인증 화면',
        }}
      />
    </Stack>
  );
}
