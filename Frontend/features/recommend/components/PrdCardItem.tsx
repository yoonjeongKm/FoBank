import { Image, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';
import { CardPrdItemProps } from '@/features/recommend/types/card/cardPrd.props';

export default function PrdCardItem({
  cardUniqueNo,
  cardPrdNm,
  cardPrdDscrpt,
  baselinePerformance,
  cardPrdLogoUrl,
  className,
}: CardPrdItemProps) {
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/recommend/my-card/[id]',
          params: { id: String(cardUniqueNo) },
        })
      }
      className={className}
    >
      <View className="flex flex-row items-center justify-start gap-4">
        <View>{cardPrdLogoUrl && <Image source={cardPrdLogoUrl} />}</View>
        <View className="flex gap-1">
          <Text className="title-lg-bold">{cardPrdNm}</Text>
          <Text>{cardPrdDscrpt}</Text>
          <View className="self-start">
            {baselinePerformance && <Tag text={baselinePerformance} />}
          </View>
          <View className="flex flex-row gap-3">
            {cardPrdDscrpt?.split(',').map((desc, idx) => (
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
