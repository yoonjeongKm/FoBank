import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { prdCardDetailMock } from '@/features/recommend/api/prdCardDetail.mock';
import CardDetailPage from '@/features/recommend/page/CardDetailPage';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams();

  console.log('디테일 페이지 진입:', { id });
  console.log('모킹 데이터:', prdCardDetailMock);

  // 해당 페이지 정보 가져오기
  const cardDetailValue = prdCardDetailMock.filter((card) => card.cardUniqueNo === id)[0];
  
  console.log('찾은 카드 데이터:', cardDetailValue);
  
  // 카드 데이터가 없으면 첫 번째 모킹 데이터 사용 (임시 해결책)
  const displayData = cardDetailValue || prdCardDetailMock[0];
  
  if (!displayData) {
    return (
      <SafeAreaView className={'flex-1'} edges={['bottom']}>
        <Text>카드 정보를 찾을 수 없습니다.</Text>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView className={'flex-1'} edges={['bottom']}>
      <CardDetailPage
        cardUniqueNo={displayData.cardUniqueNo}
        cardPrdNm={displayData.cardPrdNm}
        cardPrdDscrpt={displayData.cardPrdDscrpt}
        baselinePerformance={displayData.baselinePerformance}
        cardPrdImgUrl={displayData.cardPrdImgUrl}
        createAvail={displayData.createAvail}
        cardCreateUrl={displayData.cardCreateUrl}
        maxBenefitLimit={displayData.maxBenefitLimit}
        benefit={displayData.benefit}
        cardIssuer={displayData.cardIssuer}
      />
    </SafeAreaView>
  );
}
