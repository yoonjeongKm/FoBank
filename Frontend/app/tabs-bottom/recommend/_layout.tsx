import { Stack } from 'expo-router';
import { colors } from '@/constants/colors';

export default function RecommendLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: colors.backGroundColor2,
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
          title: '추천 홈 화면',
        }}
      />
    </Stack>
  );
}
