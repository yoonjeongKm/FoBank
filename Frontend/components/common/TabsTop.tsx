import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { RecommendTabs } from '@/type/tabs-interface';

interface Props {
  tabsItems: RecommendTabs[];
  initialRouteName?: string;
}

function TabsTop({ tabsItems, initialRouteName }: Props) {
  const [activeTab, setActiveTab] = useState(initialRouteName ?? tabsItems[0].key);

  const renderContent = () => {
    const activeTabItem = tabsItems.find(item => item.key === activeTab);
    if (!activeTabItem) return null;

    const ActiveComponent = activeTabItem.component;
    return <ActiveComponent />;
  };

  return (
    <View className="flex-1">
      <View className="flex-row bg-white shadow-transparent">
        {tabsItems.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            className={`flex-1 h-20 items-center justify-center ${
              activeTab === tab.key ? 'border-b-2 border-b-black' : 'border-b-customGray2'
            }`}
            style={{
              borderBottomWidth: activeTab === tab.key ? 3 : 3,
            }}
          >
            <Text className={`text-base ${
              activeTab === tab.key
                ? 'font-bold text-black'
                : 'font-normal text-customGray1'
            }`}>
              {tab.name}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* 넘겨주는 컴포넌트를 띄워주는 뷰 화면*/}
      <View className="flex-1">
        {renderContent()}
      </View>
    </View>
  );
}

export default TabsTop;