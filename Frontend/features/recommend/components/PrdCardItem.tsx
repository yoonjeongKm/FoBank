import { CardProduct } from '@/features/recommend/types/card/cardPrd.model';
import { Image, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';

export default function CardPrdItem({
  cardUniqueNo,
  cardPrdNm,
  cardPrdDscrpt,
  baselinePerformance,
  cardPrdLogoUrl,
}: CardProduct) {
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/recommend/card/[id]',
          params: { id: String(cardUniqueNo) },
        })
      }
    >
      <View className="flex flex-row items-center justify-start gap-4">
        <View>
          <Image source={cardPrdLogoUrl}></Image>
        </View>
        <View className={'flex gap-1'}>
          <Text className={'title-lg-bold'}>{cardPrdNm}</Text>
          <Text>{cardPrdDscrpt}</Text>
          <View className="flex self-start">
            <Tag text={baselinePerformance} />
          </View>
          <View className="flex flex-row gap-3">
            {cardPrdDscrpt.split(',').map((desc, idx) => (
              <Text key={idx} className="text-customGray1 body-sm-regular">
                {desc.trim()}
              </Text>
            ))}
          </View>
        </View>
      </View>
    </Pressable>
  );
}
