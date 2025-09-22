import { router } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';
import { useState, useRef } from 'react';

import type { CardPrdItemProps } from '@/features/recommend/types/card/cardPrd.props';

export default function PrdCardItem({
  cardUniqueNo,
  cardPrdNm,
  cardPrdDscrpt,
  baselinePerformance,
  cardPrdLogoUrl,
  className,
}: CardPrdItemProps) {
  const [cardHeight, setCardHeight] = useState(0);
  const hasMeasured = useRef(false);

  return (
    <Pressable
      onPress={() => {
        console.log('카드 클릭됨:', { cardUniqueNo, cardPrdNm });
        router.push({
          pathname: '/recommend/card/[id]',
          params: { id: cardUniqueNo },
        });
      }}
      className={`rounded-3xl border border-gray-100 bg-white p-6 ${className}`}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 2,
      }}
      onLayout={(event) => {
        if (!hasMeasured.current) {
          const { height } = event.nativeEvent.layout;
          setCardHeight(height);
          hasMeasured.current = true;
        }
      }}
    >
      <View className="flex-row items-start gap-5">
        {/* 로고 이미지 */}
        <View 
          className="rounded-2xl border border-gray-50 bg-gray-50 p-3" 
          style={{ 
            height: cardHeight > 0 ? cardHeight * 0.8 : 140, // 카드 높이의 80% (4/5)
            minHeight: 120 
          }}
        >
          {cardPrdLogoUrl ? (
            <Image
              source={{ uri: cardPrdLogoUrl }}
              style={{ 
                width: 80, 
                height: cardHeight > 0 ? cardHeight * 0.8 - 24 : 100, // 컨테이너 높이에서 패딩 제외
                resizeMode: 'contain' 
              }}
            />
          ) : (
            <View 
              className="w-20 items-center justify-center rounded-lg bg-gray-200"
              style={{ height: cardHeight > 0 ? cardHeight * 0.8 - 24 : 100 }}
            >
              <Text className="text-xs text-gray-400">No Image</Text>
            </View>
          )}
        </View>

        {/* 카드 정보 */}
        <View className="flex-1 flex-col gap-3">
          {/* 카드명 */}
          <View className="flex-row items-center justify-between">
            <Text
              className="flex-1 text-lg font-bold leading-6 text-gray-900"
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {cardPrdNm}
            </Text>
          </View>

          {/* 퍼포먼스 태그 */}
          <View className="flex-col gap-2">
            <View className="flex-row items-center gap-2">
              <View className="h-4 w-1 rounded-full bg-blue-500" />
              <Text className="text-sm font-bold text-gray-800">Minimum Spend</Text>
            </View>

            <View className="ml-3">
              <View className="rounded-lg bg-gray-100 px-3 py-2">
                <Text className="text-sm font-medium text-gray-700">
                  {baselinePerformance === '0'
                    ? 'No minimum spend'
                    : `${Number(baselinePerformance).toLocaleString()} KRW`}
                </Text>
              </View>
            </View>
          </View>

          {/* 혜택 리스트 */}
          <View className="flex-col gap-2">
            <View className="flex-row items-center gap-2">
              <View className="h-4 w-1 rounded-full bg-blue-500" />
              <Text className="text-sm font-bold text-gray-800">Benefits</Text>
            </View>

            <View className="flex-col gap-2">
              {cardPrdDscrpt && cardPrdDscrpt.trim() !== '' ? (
                cardPrdDscrpt
                  .split(/,(?!\d{3})/) // 천 단위 쉼표 무시
                  .slice(0, 3) // 최대 3개까지만 표시
                  .map((desc, idx) => (
                    <View key={idx} className="flex-row items-start gap-2">
                      <View className="mt-2 h-1.5 w-1.5 rounded-full bg-blue-400" />
                      <Text
                        className="flex-1 text-sm text-gray-600"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                      >
                        {desc.trim()}
                      </Text>
                    </View>
                  ))
              ) : (
                <Text className="py-1 text-sm italic text-gray-400">No benefits available</Text>
              )}

              {/* 더 많은 혜택이 있는 경우 표시 */}
              {cardPrdDscrpt && cardPrdDscrpt.split(/,(?!\d{3})/).length > 3 && (
                <Text className="mt-1 text-xs font-medium text-blue-500">
                  +{cardPrdDscrpt.split(/,(?!\d{3})/).length - 3} more benefits
                </Text>
              )}
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
