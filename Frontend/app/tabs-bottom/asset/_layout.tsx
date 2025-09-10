import { Stack } from 'expo-router';
import { colors } from '@/constants/colors';

export default function AssetLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="AssetPage"
        options={{
          headerShown: false,
          title: '자산 홈 화면',
        }}
      />
    </Stack>
  );
}
