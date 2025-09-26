import { Stack } from 'expo-router';

export default function AssetLayout() {
  return (
    <Stack initialRouteName="MyPage">
      <Stack.Screen
        name="MyPage"
        options={{
          headerShown: false,
          title: '마이페이지',
        }}
      />
    </Stack>
  );
}
