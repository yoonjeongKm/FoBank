import { AntDesign, Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { Pressable } from 'react-native';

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
        headerTitleAlign: 'center',
        headerShadowVisible: false,
        headerLeft: () => (
          <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
            <AntDesign name="arrow-left" size={22} color="black" />
          </Pressable>
        ),
      })}
    >
      <Stack.Screen
        name="my-account/MyAccountPage"
        options={{
          headerShown: true,
          title: 'My Account',
        }}
      />
      <Stack.Screen name="my-account-detail/[id]" options={{ headerShown: true, title: '' }} />
      <Stack.Screen
        name="my-card/MyCardPage"
        options={{
          headerShown: true,
          title: 'My Card',
        }}
      />
      <Stack.Screen name="my-card-detail/[id]" options={{ headerShown: true, title: '' }} />
      <Stack.Screen
        name="my-account-link/MyAccountLinkPage"
        options={{
          headerShown: true,
          title: '',
        }}
      />
      <Stack.Screen
        name="my-card-link/MyCardLinkPage"
        options={{
          headerShown: true,
          title: '',
        }}
      />
    </Stack>
  );
}
