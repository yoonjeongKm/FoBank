import { ScrollView, Text, View } from 'react-native';
import { mockAccountPrdList } from '@/features/recommend/api/prdAccountList.mock';
import PrdAccountItem from '@/features/recommend/components/PrdAccountItem';

const accountMockData = mockAccountPrdList;

function AccountPage() {
  return (
    <ScrollView className={'bg-white'}>
      <View className="mt-5 gap-10 px-4 pb-4">
        {accountMockData.map((account) => (
          <PrdAccountItem key={account.acctPrdId} {...account} />
        ))}
      </View>
    </ScrollView>
  );
}

export default AccountPage;
