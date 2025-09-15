import { useLocalSearchParams } from 'expo-router';
import { View, Text } from 'react-native';
import { prdCardDetailMock } from '@/features/recommend/api/prdCardDetail.mock';
import CardDetailPage from '@/features/recommend/page/CardDetailPage';

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams();

  // 해당 페이지 정보 가져오기
  const cardDetailValue = prdCardDetailMock.filter((card) => card.cardUniqueNo === id)[0];
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <CardDetailPage
        cardUniqueNo={cardDetailValue.cardUniqueNo}
        cardPrdNm={''}
        cardPrdDscrpt={null}
        baselinePerformance={null}
        cardPrdImgUrl={null}
        createAvail={false}
        cardCreateUrl={null}
        maxBenefitLimit={null}
        benefit={[]}
        cardIssuer={[]}
      />
    </View>
  );
}
