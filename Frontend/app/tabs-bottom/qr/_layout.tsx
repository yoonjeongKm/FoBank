import { Stack } from 'expo-router';
import { colors } from '@/constants/colors';

export default function QRLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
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
