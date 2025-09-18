import { Stack } from 'expo-router';
import { Pressable } from 'react-native';
import { AntDesign } from '@expo/vector-icons';

export default function AssetLayout() {
  return (
    <Stack
      screenOptions={({ navigation }) => ({
        headerStyle: {
          backgroundColor: 'white',
        },
        headerTintColor: 'black',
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
      <Stack.Screen name="my-account/[id]" options={{ headerShown: true, title: 'My Account' }} />
      <Stack.Screen name="my-card/MyCardPage" options={{ headerShown: true, title: 'My Card' }} />
      <Stack.Screen
        name="my-card-detail/[id]"
        options={{ headerShown: true, title: '카드 상세' }}
      />
    </Stack>
  );
}
