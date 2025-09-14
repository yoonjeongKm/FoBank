import { ScrollView, Text, View } from 'react-native';
import { mockAccountPrdList } from '@/features/recommend/api/prdAccountList.mock';
import PrdAccountItem from '@/features/recommend/components/PrdAccountItem';

const accountMockData = mockAccountPrdList;

function AccountPage() {
  return (
    <ScrollView className={'bg-white'}>
      <Text className={'p-4 title-xl-bold'}>Recommended Accounts</Text>

      <View className="gap-10 px-4 pb-5">
        {accountMockData.map((account) => (
          <PrdAccountItem key={account.acctPrdId} {...account} />
        ))}
      </View>
    </ScrollView>
  );
}

export default AccountPage;
