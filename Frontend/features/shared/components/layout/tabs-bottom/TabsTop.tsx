import { View, Text, Pressable } from 'react-native';
import { TabsProps } from './TabsTop.types';
import { useTabsTop } from '@/features/shared/components/layout/tabs-bottom/useTabsTop';

function TabsTop({ tabsItems, initialRouteName }: TabsProps) {
  const { activeTab, setActiveTab, getActiveComponent } = useTabsTop(tabsItems, initialRouteName);

  const ActiveComponent = getActiveComponent();

  return (
    <View className="flex-1">
      <View className="flex-row bg-white shadow-transparent">
        {tabsItems.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            className={`h-20 flex-1 items-center justify-center ${
              activeTab === tab.key ? 'border-b-2 border-b-black' : 'border-b-customGray2'
            }`}
            style={{ borderBottomWidth: 3 }}
          >
            <Text
              className={`text-base ${
                activeTab === tab.key ? 'font-bold text-black' : 'font-normal text-customGray1'
              }`}
            >
              {tab.name}
            </Text>
          </Pressable>
        ))}
      </View>
      <View className="flex-1">{ActiveComponent && <ActiveComponent />}</View>
    </View>
  );
}

export default TabsTop;
