import { CardPrdItemDetailProps } from '@/features/recommend/types/card/cardPrd.props';
import { Image, ScrollView, Text, View } from 'react-native';

export default function CardDetailPage({
  cardUniqueNo,
  cardPrdNm,
  cardPrdDscrpt,
  baselinePerformance,
  cardPrdImgUrl,
  createAvail,
  cardCreateUrl,
  maxBenefitLimit,
  benefit,
  className,
}: CardPrdItemDetailProps) {
  return (
    <View>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: 80,
        }}
      >
        <View>
          {cardPrdImgUrl && (
            <Image
              source={cardPrdImgUrl}
              style={{ width: 40, height: 40, resizeMode: 'contain' }}
            />
          )}{' '}
          <Text className="title-xl-bold">{cardUniqueNo}</Text>
          <Text className="title-xl-bold">{cardPrdNm}</Text>
          <Text className="title-xl-bold">{cardPrdDscrpt}</Text>
          <Text className="title-xl-bold">{baselinePerformance}</Text>
          <Text className="title-xl-bold">{createAvail}</Text>
          <Text className="title-xl-bold">{cardCreateUrl}</Text>
          <Text className="title-xl-bold">{maxBenefitLimit}</Text>
        </View>
      </ScrollView>
    </View>
  );
}
