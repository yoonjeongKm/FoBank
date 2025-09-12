import { Stack } from 'expo-router';

export default function HomeLayout() {
  return (
    <Stack initialRouteName="HomePage">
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
