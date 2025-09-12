import { RecommendTabProps } from '@/features/shared/type/tabs-interface';
import CardPage from '@/app/tabs-bottom/recommend/CardPage';
import AccountPage from '@/app/tabs-bottom/recommend/AccountPage';

const assetTabsScreen: RecommendTabProps[] = [
  { name: 'Card', key: 'Card', component: CardPage },
  { name: 'Account', key: 'Account', component: AccountPage },
];

export { assetTabsScreen };
