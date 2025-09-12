import { Stack } from 'expo-router';

export default function NoticeLayout() {
  return (
    <Stack initialRouteName="NoticePage">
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
