import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { View } from 'react-native';

import { colors } from '@/constants/colors';
export default function TabsBottomLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.black, // tabBar active color
        tabBarIconStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 10,
        }, // tabBar의 스타일링
        headerShown: false, // 헤더 출력, 미출력
        tabBarShowLabel: false, // tabBar의 label 을 숨겨주는 기능
      }}
      initialRouteName="index"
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
            <AntDesign name="heart" size={25} color={focused ? colors.black : colors.customGray1} />
          ),
        }}
      />
      <Tabs.Screen
        name="qr"
        options={{
          tabBarShowLabel: false,
          tabBarIcon: ({ focused }) => (
            <View
              className={`
              `}
              style={{
                backgroundColor: focused ? colors.primaryBlue2 : colors.primaryBlue1,
              }}
            >
              <MaterialIcons name="qr-code" size={28} color="#fff" />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="notice"
        options={{
          title: 'Notice',
          tabBarIcon: ({ focused }) => (
            <AntDesign
              name={'notification'}
              size={25}
              color={focused ? colors.black : colors.customGray1}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="mypage"
        options={{
          title: 'MyPage',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={'person-circle-outline'}
              size={28}
              color={focused ? colors.black : colors.customGray1}
            ></Ionicons>
          ),
        }}
      />
    </Tabs>
  );
}
