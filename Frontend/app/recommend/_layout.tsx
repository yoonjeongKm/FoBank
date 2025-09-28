import { Stack } from 'expo-router';

export default function RecommendLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="card/[id]"
        options={{
          headerShown: false,
          title: '[id] 화면',
        }}
      />
      <Stack.Screen
        name="account/[id]"
        options={{
          headerShown: false,
          title: '[id] 화면',
        }}
      />
    </Stack>
  );
}
