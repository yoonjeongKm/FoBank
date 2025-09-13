import { Stack } from 'expo-router';

export default function QRLayout() {
  return (
    <Stack initialRouteName="QrPage">
      <Stack.Screen
        name="QrPage"
        options={{
          headerShown: false,
          title: 'QR 홈 화면',
        }}
      />
    </Stack>
  );
}
