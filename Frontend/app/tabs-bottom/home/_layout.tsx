import { Stack } from 'expo-router';
import { colors } from '@/constants/colors';

export default function HomeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="HomePage"
        options={{
          headerShown: false,
          title: '홈 화면',
        }}
      />
    </Stack>
  );
}
