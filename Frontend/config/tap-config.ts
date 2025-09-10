import { RecommendTabs } from '@/type/tabs-interface';
import CardPage from '@/app/tabs-bottom/recommend/CardPage';
import AccountPage from '@/app/tabs-bottom/recommend/AccountPage';

const assetTabsScreen: RecommendTabs[] = [
  { name: 'Card', key: 'Card', component: CardPage },
  { name: 'Account', key: 'Account', component: AccountPage },
];

export { assetTabsScreen };
