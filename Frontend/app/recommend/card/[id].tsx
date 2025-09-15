import { useLocalSearchParams } from 'expo-router';
import { prdCardDetailMock } from '@/features/recommend/api/prdCardDetail.mock';
import CardDetailPage from '@/features/recommend/page/CardDetailPage';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams();

  // 해당 페이지 정보 가져오기
  const cardDetailValue = prdCardDetailMock.filter((card) => card.cardUniqueNo === id)[0];
  return (
    <SafeAreaView className={'flex-1'} edges={['bottom']}>
      <CardDetailPage
        cardUniqueNo={cardDetailValue.cardUniqueNo}
        cardPrdNm={cardDetailValue.cardPrdNm}
        cardPrdDscrpt={cardDetailValue.cardPrdDscrpt}
        baselinePerformance={cardDetailValue.baselinePerformance}
        cardPrdImgUrl={cardDetailValue.cardPrdImgUrl}
        createAvail={cardDetailValue.createAvail}
        cardCreateUrl={cardDetailValue.cardCreateUrl}
        maxBenefitLimit={cardDetailValue.maxBenefitLimit}
        benefit={cardDetailValue.benefit}
        cardIssuer={cardDetailValue.cardIssuer}
      />
    </SafeAreaView>
  );
}
