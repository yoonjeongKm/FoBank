import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { dummyCardList } from '@/features/asset/api/cardData.mock';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import Section from '@/features/shared/components/layout/section/Section';

export default function AssetMyCardLinkPage() {
  // 더미 카드 데이터
  const cardMockData = dummyCardList.cardList;

  // 더보기 상태 관리 (기본 5개만 표시)
  const [showAll, setShowAll] = useState(false);

  // 표시할 카드 데이터
  const displayedCards = showAll ? cardMockData : cardMockData.slice(0, 5);

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-gray-50">
      {/* 전체 레이아웃 (하단 버튼 포함) */}
      <DetailLayout buttonText={'Link Card'} onPress={() => console.log('카드 연동하기')}>
        <ScrollView className="flex gap-6 p-4">
          {/* 카드 목록 섹션 */}
          <View
            className="flex-1 rounded-3xl bg-white p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 6,
              elevation: 2,
            }}
          >
            <Text className="mb-4 text-gray-900 title-lg-bold">Available Cards</Text>

            <View className="flex gap-3">
              {displayedCards.map((card) => (
                <Pressable key={card.cardNo} onPress={() => console.log('✅ 선택:', card.cardNo)}>
                  <View className="flex-row items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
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

            {/* 더보기 버튼 */}
            {cardMockData.length > 5 && (
              <View className="mt-4 items-center">
                <Pressable
                  onPress={() => setShowAll((prev) => !prev)}
                  className="flex w-1/2 items-center justify-center rounded-full border border-primaryBlue1 px-4 py-2"
                >
                  <Text className="body-xss-medium text-primaryBlue1">
                    {showAll ? 'Show Less ▲' : 'Show More ▼'}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* 카드 연동 안내 섹션 */}
          <View
            className="mt-6 flex-1 rounded-3xl bg-white p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 6,
              elevation: 2,
            }}
          >
            {/* 제목 + 설명 */}
            <Text className="mb-3 text-gray-900 title-lg-bold">Link Your Card</Text>
            <Text className="mb-6 text-customGray1 body-sm-regular">
              Import your own cards to check usage history and benefits.
            </Text>

            {/* 연동 후 제공 기능 */}
            <View className="mb-6 rounded-xl bg-customGray3 px-5 py-6">
              <Text className="mb-3 text-black body-sm-bold">What you can do after linking</Text>
              <Text className="leading-6 text-customGray1 body-xs-regular">
                • View card transactions and balances{'\n'}• Manage bills and receive payment alerts
                {'\n'}• Track benefits and rewards in one place
              </Text>
            </View>

            {/* 보안 안내 */}
            <Text className="leading-6 text-customGray1 body-xs-regular">
              All card information is securely encrypted.{'\n'}
              No data will be shared without your consent.
            </Text>
          </View>
        </ScrollView>
      </DetailLayout>
    </SafeAreaView>
  );
}
