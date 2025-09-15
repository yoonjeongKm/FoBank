import { useLocalSearchParams } from 'expo-router';
import { View, Text } from 'react-native';
import { prdCardDetailMock } from '@/features/recommend/api/prdCardDetail.mock';

export default function CardDetailPage() {
  const { id } = useLocalSearchParams();

  // 해당 페이지 정보 가져오기
  const cardDetailValue = prdCardDetailMock.filter((card) => card.cardUniqueNo === id)[0];
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="title-lg-bold">Card Detail</Text>
      <Text className="body-md-regular">선택한 카드 ID: {id}</Text>
    </View>
  );
}
