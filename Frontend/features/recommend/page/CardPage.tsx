import { ScrollView, Text, View } from 'react-native';
import { mockCardPrdList } from '@/features/recommend/api/prdCardList.mock';
import PrdCardItem from '@/features/recommend/components/PrdCardItem';

const cardMockData = mockCardPrdList;

function CardPage() {
  return (
    <ScrollView className="bg-white">
      <Text className="p-4 title-xl-bold">Recommended Cards</Text>

      <View className="gap-10 px-4 pb-5">
        {cardMockData.map((card) => (
          <PrdCardItem key={card.cardUniqueNo} {...card} />
        ))}
      </View>
    </ScrollView>
  );
}

export default CardPage;
