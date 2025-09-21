import { Ionicons } from '@expo/vector-icons';
import { router, useNavigation } from 'expo-router';
import React, { useLayoutEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { dummyCardList } from '@/features/asset/api/cardData.mock';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import Section from '@/features/shared/components/layout/section/Section';
import SettingModal from '@/features/shared/components/layout/SettingModal';

const cardMockData = dummyCardList.cardList;

export default function AssetMyCardPage() {
  const navigation = useNavigation();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const closeMenuModal = () => setIsModalVisible(false);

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

  const displayedCards = showAll ? cardMockData : cardMockData.slice(0, 5);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      <ScrollView>
        {/* Card Spending Section */}
        <Section
          title="This Month’s Card Spending"
          titleTextClassName="body-sm-regular"
          childrenClassName="mt-0"
        >
          <View className="flex gap-2">
            <Text className="title-xl-bold">197,760 KRW</Text>

            {displayedCards.map((cardMockDatum) => (
              <Pressable
                key={cardMockDatum.cardNo}
                onPress={() =>
                  router.push({
                    pathname: '/asset/my-card-detail/[id]',
                    params: { id: cardMockDatum.cardNo.toString() },
                  })
                }
              >
                <MyAssetItem
                  image={
                    <Image
                      source={cardMockDatum.cardPrdImgUrl!}
                      style={{ width: 40, height: 80, resizeMode: 'contain' }}
                    />
                  }
                  title={cardMockDatum.cardNick}
                  amount={cardMockDatum.wthdDate}
                  className="ml-2"
                />
              </Pressable>
            ))}

            {/* Show More Button */}
            {cardMockData.length > 5 && (
              <View className="flex-1 items-center">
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
        </Section>

        {/* Info / Recommendation Section */}
        <Section>
          <View className="mt-6 px-4">
            {/* Overview */}
            <View className="mb-10">
              <Text className="title-md-bold mb-2">Track All Your Card Spending</Text>
              <Text className="text-customGray1 body-sm-regular">
                Connect your credit and debit cards to monitor your spending in one place. Stay on
                top of your monthly bills, transactions, and payment schedules.
              </Text>
            </View>

            {/* Recommendation */}
            <View className="mb-10">
              <Text className="title-md-bold mb-2">Get the Most Out of Your Cards</Text>
              <Text className="text-customGray1 body-sm-regular">
                Discover cards with benefits that match your lifestyle. Whether it&#39;s cashback,
                travel rewards, or fee-free cards, find the right card for smarter financial
                choices.
              </Text>
            </View>

            {/* Financial Tips */}
            <View className="mb-6">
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

            {/* CTA Button */}
            <View className="items-center">
              <Pressable
                onPress={() => router.push('/(tabs)/recommend/RecommendPage')}
                className="w-full flex-row items-center justify-center rounded-full bg-primaryBlue1 px-8 py-4 shadow-md"
              >
                <Ionicons name="card-outline" size={20} color="white" style={{ marginRight: 8 }} />
                <Text className="text-white body-md-bold">Get Card Recommendations</Text>
              </Pressable>
            </View>
          </View>
        </Section>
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
