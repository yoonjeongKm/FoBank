import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RecommendTabs } from '@/type/tabs-interface';
import { Text, View } from 'react-native';

const Tab = createMaterialTopTabNavigator();

interface Props {
  tabsItems: RecommendTabs[];
  initialRouteName?: string;
}

function TabsTop({ tabsItems, initialRouteName }: Props) {
  return (
    <Tab.Navigator
      initialRouteName={initialRouteName ?? tabsItems[0].key}
      screenOptions={{
        tabBarIndicatorStyle: {
          backgroundColor: `black`,
          height: 3,
        },
        tabBarStyle: { backgroundColor: 'white', shadowColor: 'transparent' },
      }}
    >
      {tabsItems.map((item) => (
        <Tab.Screen
          key={item.key}
          name={item.key}
          component={item.component}
          options={{
            tabBarLabel: ({ focused }) => (
              <View className={'h-14 flex-1 items-center justify-center'}>
                <Text className={`title-lg-bold ${focused ? 'text-black' : 'text-customGray1'}`}>
                  {item.name}
                </Text>
              </View>
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

export default TabsTop;
