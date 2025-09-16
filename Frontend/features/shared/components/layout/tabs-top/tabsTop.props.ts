import type { ComponentType } from 'react';

interface RecommendTabProps {
  key: string;
  name: string;
  component: ComponentType<any>;
}

interface TabsProps {
  tabsItems: RecommendTabProps[];
  initialRouteName?: string;
}

export { RecommendTabProps, TabsProps };
