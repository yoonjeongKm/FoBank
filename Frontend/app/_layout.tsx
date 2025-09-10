import { Stack } from 'expo-router';

import './global.css';

export default function RootLayout() {
  return <RootNavigator />;
}

function RootNavigator() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="tabs-bottom" options={{ headerShown: false }} />
    </Stack>
  );
}
