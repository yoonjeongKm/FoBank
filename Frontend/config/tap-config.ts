import { RecommendTabProps } from '@/features/shared/components/layout/tabs-bottom/TabsTop.types';
import CardPage from '@/features/recommend/page/CardPage';
import AccountPage from '@/features/recommend/page/AccountPage';

const assetTabsScreen: RecommendTabProps[] = [
  { name: 'Card', key: 'Card', component: CardPage },
  { name: 'Account', key: 'Account', component: AccountPage },
];

export { assetTabsScreen };
