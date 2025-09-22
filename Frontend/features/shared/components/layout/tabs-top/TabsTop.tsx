import { Pressable, Text, View } from 'react-native';

import { useTabsTop } from '@/features/shared/components/layout/tabs-top/useTabsTop';

import type { TabsProps } from './tabsTop.props';

function TabsTop({ tabsItems, initialRouteName }: TabsProps) {
  const { activeTab, setActiveTab, getActiveComponent } = useTabsTop(tabsItems, initialRouteName);

  const ActiveComponent = getActiveComponent();

  return (
    <View className="flex-1 bg-backGroundColor1">
      {/* 탭 헤더 */}
      <View
        className="mx-4 mb-2 mt-2 rounded-2xl bg-white p-2"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 1,
        }}
      >
        <View className="flex-row">
          {tabsItems.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              className={`flex-1 items-center justify-center rounded-xl py-3 ${
                activeTab === tab.key ? 'bg-blue-50' : 'bg-transparent'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  activeTab === tab.key ? 'font-bold text-blue-600' : 'font-normal text-gray-600'
                }`}
              >
                {tab.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* 컨텐츠 영역 */}
      <View className="flex-1 px-2">{ActiveComponent && <ActiveComponent />}</View>
    </View>
  );
}

export default TabsTop;
