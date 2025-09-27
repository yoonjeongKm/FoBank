import { Stack } from 'expo-router';

export default function MyPageLayout() {
  return (
    <Stack initialRouteName="MyPage">
      <Stack.Screen
        name="MyPage"
        options={{
          headerShown: false,
          title: 'My Profile',
        }}
      />
    </Stack>
  );
}
