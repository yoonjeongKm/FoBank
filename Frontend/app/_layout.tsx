import { Stack } from 'expo-router';

import './global.css';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView>
      <RootNavigator />
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  return (
    <Stack initialRouteName="tabs-bottom">
      <Stack.Screen name="tabs-bottom" options={{ headerShown: false }} />
      <Stack.Screen name="common" options={{ headerShown: false }} />
    </Stack>
  );
}
