import { Stack } from 'expo-router';
import { colors } from '@/constants/colors';

export default function NoticeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="NoticePage"
        options={{
          headerShown: false,
          title: '공지 홈 화면',
        }}
      />
    </Stack>
  );
}
