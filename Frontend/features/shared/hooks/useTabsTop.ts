// hooks/useTabsTop.ts
import { useState } from 'react';
import { RecommendTabProps } from '@/features/shared/type/tabs-interface';

export function useTabsTop(tabsItems: RecommendTabProps[], initialRouteName?: string) {
  const [activeTab, setActiveTab] = useState(initialRouteName ?? tabsItems[0].key);

  const getActiveComponent = () => {
    const activeTabItem = tabsItems.find((item) => item.key === activeTab);
    if (!activeTabItem) return null;
    return activeTabItem.component;
  };

  return { activeTab, setActiveTab, getActiveComponent };
}
