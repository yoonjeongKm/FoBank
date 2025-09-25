import './global.css';

import { AntDesign } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Pressable } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { QueryProvider } from '@/features/shared/providers/QueryProvider';

export default function RootLayout() {
  return (
    <QueryProvider>
      <GestureHandlerRootView className="flex-1">
        <RootNavigator />
      </GestureHandlerRootView>
    </QueryProvider>
  );
}

function RootNavigator() {
  return (
    <Stack
      initialRouteName="common"
      screenOptions={({ navigation }) => ({
        headerStyle: {
          backgroundColor: 'white', // 헤더 배경색
        },
        headerTintColor: 'black', // 헤더 텍스트/아이콘 색
        headerTitleStyle: {
          fontSize: 20,
          fontWeight: 'bold',
        },
        headerLeft: () => (
          <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
            <AntDesign name="arrow-left" size={22} color="black" />
          </Pressable>
        ),
      })}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="common" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="user" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="test" options={{ headerShown: true, title: '' }} />
      <Stack.Screen name="notice" options={{ headerShown: true, title: '' }} />
      <Stack.Screen name="recommend" options={{ headerShown: true, title: '' }} />
      <Stack.Screen name="payment" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="asset" options={{ headerShown: false, title: '' }} />
      <Stack.Screen name="transfer" options={{ headerShown: true, title: '' }} />
    </Stack>
  );
}
