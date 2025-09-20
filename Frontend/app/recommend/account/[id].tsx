import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { prdAccountDetailMock } from '@/features/recommend/api/prdAccountDetail.mock';
import AccountDetailPage from '@/features/recommend/page/AccountDetailPage';

export default function AccoutDetailScreen() {
  const { id } = useLocalSearchParams();

  // 해당 페이지 정보 가져오기
  const accountDetail = prdAccountDetailMock.filter(
    (account) => account.acctPrdId === Number(id),
  )[0];

  return (
    <SafeAreaView className={'flex-1'} edges={['bottom']}>
      <AccountDetailPage
        acctPrdId={accountDetail.acctPrdId}
        bank={accountDetail.bank}
        acctNm={accountDetail.acctNm}
        basisInterRate={accountDetail.basisInterRate}
        maxInterRate={accountDetail.maxInterRate}
        acctPrdInterRateDscprt={accountDetail.acctPrdInterRateDscprt}
        eligibilityCriteria={accountDetail.eligibilityCriteria}
        acctCreateUrl={accountDetail.acctCreateUrl}
        acctPrdDscrpt={accountDetail.acctPrdDscrpt}
      />
    </SafeAreaView>
  );
}
