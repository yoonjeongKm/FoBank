import { Stack } from 'expo-router';
import { colors } from '@/constants/colors';

export default function NoticeLayout() {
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
          title: '공지 홈 화면',
        }}
      />
    </Stack>
  );
}
