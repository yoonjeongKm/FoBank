import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { dummyCardList } from '@/features/asset/api/cardData.mock';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import Section from '@/features/shared/components/layout/section/Section';

export default function AssetMyCardLinkPage() {
  // 더미 카드 데이터
  const cardMockData = dummyCardList.cardList;

  // 더보기 상태 관리 (기본은 5개만 표시)
  const [showAll, setShowAll] = useState(false);

  // 표시할 카드 데이터 (5개 또는 전체)
  const displayedCards = showAll ? cardMockData : cardMockData.slice(0, 5);

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
      {/* 전체 페이지 레이아웃 (하단 버튼 포함) */}
      <DetailLayout buttonText={'Link Card'} onPress={() => console.log('카드 연동하기')}>
        <ScrollView className="flex">
          {/* 카드 목록 섹션 */}
          <Section className="px-6">
            <Text className="mb-4 text-black title-xl-bold">Available Cards</Text>

            <View className="flex gap-2">
              {/* 카드 리스트 출력 */}
              {displayedCards.map((card) => (
                <Pressable key={card.cardNo} onPress={() => console.log('✅ 선택:', card.cardNo)}>
                  <View className="flex-row items-center justify-between border-b border-gray-200 py-3">
                    {/* 카드 로고 + 이름 */}
                    <View className="flex-row items-center gap-3">
                      {card.cardPrdImgUrl && (
                        <Image
                          source={card.cardPrdImgUrl}
                          style={{ width: 50, height: 35, resizeMode: 'contain' }}
                        />
                      )}
                      <View>
                        <Text className="text-base text-black">{card.cardNick}</Text>
                        <Text className="text-sm text-customGray1">{card.cardNo}</Text>
                      </View>
                    </View>

                    {/* 최근 사용일 */}
                    <Text className="text-sm text-customGray1">Last Used {card.wthdDate}</Text>
                  </View>
                </Pressable>
              ))}
            </View>

            {/* 더보기 / 접기 버튼 */}
            {cardMockData.length > 5 && (
              <View className="mt-4 flex items-center">
                <Pressable
                  onPress={() => setShowAll((prev) => !prev)}
                  className="flex w-3/5 items-center justify-center rounded-md border border-primaryBlue1 px-4 py-2"
                >
                  <Text className="body-xss-medium text-primaryBlue1">
                    {showAll ? 'Show Less ▲' : 'Show More ▼'}
                  </Text>
                </Pressable>
              </View>
            )}
          </Section>

          {/* 카드 연동 안내 섹션 */}
          <Section className="px-6">
            {/* 제목 및 설명 */}
            <View className="mb-6">
              <Text className="text-black body-md-bold">Link Your Card</Text>
              <Text className="mt-2 text-base text-customGray1">
                Import your own cards to check usage history and benefits.
              </Text>
            </View>

            {/* 연동 시 제공 기능 */}
            <View className="mb-6 rounded-xl bg-customGray3 px-5 py-6">
              <Text className="mb-3 text-black body-sm-bold">What you can do after linking</Text>
              <Text className="leading-6 text-customGray1 body-xs-regular">
                • View card transactions and balances{'\n'}• Manage bills and receive payment alerts
                {'\n'}• Track benefits and rewards in one place
              </Text>
            </View>

            {/* 보안 안내 문구 */}
            <View className="mb-6">
              <Text className="leading-6 text-customGray1 body-xs-regular">
                All card information is securely encrypted.{'\n'}
                No data will be shared without your consent.
              </Text>
            </View>
          </Section>
        </ScrollView>
      </DetailLayout>
    </SafeAreaView>
  );
}
