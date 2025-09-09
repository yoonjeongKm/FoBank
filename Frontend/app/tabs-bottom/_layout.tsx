import { Tabs } from 'expo-router';
import { colors } from '@/constants/colors';
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';

export default function TabsBottomLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.black,
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <AntDesign
              name={'home'}
              size={25}
              color={focused ? colors.black : colors.customGray1}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="recommend"
        options={{
          title: 'Recommend',
          tabBarIcon: ({ focused }) => (
            <AntDesign name="like2" size={25} color={focused ? colors.black : colors.customGray1} />
          ),
        }}
      />
      <Tabs.Screen
        name="qr"
        options={{
          title: 'QR',
          tabBarIcon: ({ focused }) => (
            <MaterialIcons
              name={'qr-code'}
              size={25}
              color={focused ? colors.black : colors.customGray1}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="asset"
        options={{
          title: 'Asset',
          tabBarIcon: ({ focused }) => (
            <MaterialIcons
              name={'attach-money'}
              size={25}
              color={focused ? colors.black : colors.customGray1}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="notice"
        options={{
          title: 'Notice',
          tabBarIcon: ({ color, focused }) => (
            <AntDesign
              name={'exclamationcircleo'}
              size={25}
              color={focused ? colors.black : colors.customGray1}
            />
          ),
        }}
      />
    </Tabs>
  );
}
