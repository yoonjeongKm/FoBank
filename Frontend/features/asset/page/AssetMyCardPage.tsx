import { Ionicons } from '@expo/vector-icons';
import { router, useNavigation } from 'expo-router';
import React, { useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FoFoImage from '@/assets/png/FoFoQue.png';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import { useMyCardList } from '@/features/asset/hooks/useCardQuery';
import SettingModal from '@/features/shared/components/layout/SettingModal';

export default function AssetMyCardPage() {
  const navigation = useNavigation();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const closeMenuModal = () => setIsModalVisible(false);

  const { data, isLoading, isError } = useMyCardList({});
  const [showAll, setShowAll] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => setIsModalVisible(true)}>
          <Ionicons name="add-circle-outline" size={24} color="black" />
        </Pressable>
      ),
    });
  }, [navigation]);

  //  showAll 여부에 따라 앞 5개 또는 전체 리스트 반환
  const displayedCards = showAll ? (data?.cardList ?? []) : (data?.cardList ?? []).slice(0, 5);

  // 이번 달 지출 총합 (mock: card.wthdAmount 라는 값이 있다고 가정)
  const totalSpending = data?.cardList?.reduce(
    (sum, card) => sum + (Number(card.monthlySpending) || 0),
    0,
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['bottom']}>
      <ScrollView className="p-4">
        {/* 카드 지출 요약 */}
        <View
          className="mb-6 rounded-3xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          {isLoading ? (
            <View className="flex-1 items-center justify-center py-8">
              <ActivityIndicator size="large" color="#007AFF" />
            </View>
          ) : isError ? (
            <View className="flex-1 items-center justify-center py-8">
              <Image
                source={FoFoImage}
                style={{ width: 150, height: 150, resizeMode: 'contain' }}
              />
              <Text className="title-md-medium mt-4 text-customGray1">Failed to load cards</Text>
            </View>
          ) : data && data.cardList.length > 0 ? (
            <View className="flex gap-4">
              {/* 이번 달 총 지출 */}
              <View className="mb-2">
                <Text className="text-customGray1 body-sm-medium">This Month’s Spending</Text>
                <Text className="mt-1 text-gray-900 title-xl-bold">
                  {totalSpending?.toLocaleString('ko-KR') ?? 0} KRW
                </Text>
              </View>

              {/* 카드 리스트 */}
              {displayedCards.map((card) => (
                <Pressable
                  key={card.cardNo}
                  onPress={() =>
                    router.push({
                      pathname: '/asset/my-card-detail/[id]',
                      params: { id: card.cardNo.toString() },
                    })
                  }
                >
                  <MyAssetItem
                    image={
                      <Image
                        source={{ uri: card.cardPrdImgUrl! }}
                        style={{ width: 40, height: 80, resizeMode: 'contain' }}
                      />
                    }
                    title={card.cardNick}
                    amount={`${Number(card.monthlySpending).toLocaleString('ko-KR')} KRW`}
                    className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
                  />
                </Pressable>
              ))}

              {/* Show More Button */}
              {data.cardList.length > 5 && (
                <View className="mt-2 flex-1 items-center">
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
            </View>
          ) : (
            <View className="flex-1 items-center justify-center py-8">
              <Text className="text-customGray1">No cards available</Text>
            </View>
          )}
        </View>

        {/* Info / Recommendation Section */}
        <View
          className="mb-6 rounded-3xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          {/* Overview */}
          <View className="mb-8">
            <Text className="title-md-bold mb-2">Track All Your Card Spending</Text>
            <Text className="text-customGray1 body-sm-regular">
              Connect your credit and debit cards to monitor your spending in one place. Stay on top
              of your monthly bills, transactions, and payment schedules.
            </Text>
          </View>

          {/* Recommendation */}
          <View className="mb-8">
            <Text className="title-md-bold mb-2">Get the Most Out of Your Cards</Text>
            <Text className="text-customGray1 body-sm-regular">
              Discover cards with benefits that match your lifestyle. Whether it&#39;s cashback,
              travel rewards, or fee-free cards, find the right card for smarter financial choices.
            </Text>
          </View>

          {/* Financial Tips */}
          <View>
            <Text className="title-md-bold mb-3">Card Usage Tips</Text>
            <View className="rounded-xl bg-customGray3 p-4">
              <Text className="mb-1 text-customGray1 body-xs-regular">
                • Pay your full balance on time to avoid interest charges.
              </Text>
              <Text className="mb-1 text-customGray1 body-xs-regular">
                • Use cashback or reward cards for your everyday purchases.
              </Text>
              <Text className="text-customGray1 body-xs-regular">
                • Limit the number of active cards to keep track of expenses easily.
              </Text>
            </View>
          </View>
        </View>

        {/* CTA Button */}
        <View className="mb-10 items-center">
          <Pressable
            onPress={() => router.push('/(tabs)/recommend/RecommendPage')}
            className="w-full flex-row items-center justify-center rounded-full bg-primaryBlue1 px-8 py-4 shadow-md"
          >
            <Ionicons name="card-outline" size={20} color="white" style={{ marginRight: 8 }} />
            <Text className="text-white body-md-bold">Get Card Recommendations</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Settings Modal */}
      <SettingModal isVisible={isModalVisible} onClose={closeMenuModal} setTitle="Card Settings">
        <Pressable
          onPress={() => {
            setIsModalVisible(false);
            router.push({
              pathname: '/payment/VerificationPage',
              params: {
                successRoute: '/asset/my-card-link/MyCardLinkPage',
                from: 'assets',
              },
            });
          }}
        >
          <View className="py-3">
            <Text>Link New Card</Text>
          </View>
        </Pressable>
      </SettingModal>
    </SafeAreaView>
  );
}
