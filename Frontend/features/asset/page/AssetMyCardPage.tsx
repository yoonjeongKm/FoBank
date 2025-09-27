import { Ionicons } from '@expo/vector-icons';
import { router, useNavigation } from 'expo-router';
import React, { useLayoutEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import { useMyCardList } from '@/features/asset/hooks/useCardQuery';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import { requirePinVerification } from '@/features/shared/utils/authRedirect';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import IsError from '@/features/shared/components/ui/IsError';
import { useAuthStore } from '@/features/shared/store/authStore';

export default function AssetMyCardPage() {
  const navigation = useNavigation();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const closeMenuModal = () => setIsModalVisible(false);

  const { data, isLoading, isError } = useMyCardList({});
  const [showAll, setShowAll] = useState(false);

  // ✅ 주카드 ID (없으면 그냥 일반 처리)
  const mainCardId = useAuthStore.getState().user?.primaryCardId;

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
            <IsLoading />
          ) : isError ? (
            <IsError content={'Failed to load accounts. Please try again.'} />
          ) : !data || data.cardList.length === 0 ? (
            <IsError content={'There are no linked cards.'} />
          ) : (
            <View className="flex gap-4">
              {/* 이번 달 총 지출 */}
              <View className="mb-2">
                <Text className="text-customGray1 body-sm-medium">This Month’s Spending</Text>
              </View>

              {/* 카드 리스트 */}
              {displayedCards.map((card) => {
                const isMain = mainCardId && card.cardId === mainCardId; // ✅ 주카드 여부 판별
                return (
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
                          resizeMode="contain"
                          style={{
                            width: 40,
                            height: 40,
                            transform: [{ rotate: '90deg' }], // 👉 오른쪽 90도 회전
                          }}
                        />
                      }
                      title={
                        <View className="flex-row items-center gap-2">
                          <Text
                            className="flex-shrink text-gray-800 body-sm-bold"
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            {card.cardNick || `Card ${card.cardNo}`}
                          </Text>
                          {isMain && (
                            <View className="rounded-full bg-primaryBlue1 px-2 py-0.5">
                              <Text className="text-xs font-bold text-white">Main</Text>
                            </View>
                          )}
                        </View>
                      }
                      className={`rounded-xl px-4 py-3 ${
                        isMain
                          ? 'border-2 border-primaryBlue1 bg-blue-50'
                          : 'border border-gray-100 bg-gray-50'
                      }`}
                      amount={''}
                    />
                  </Pressable>
                );
              })}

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
          )}
        </View>

        {/* Info / Recommendation Section */}
        <View
          className="mb-6 rounded-3xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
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
            requirePinVerification('/asset/my-card-link/MyCardLinkPage');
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
