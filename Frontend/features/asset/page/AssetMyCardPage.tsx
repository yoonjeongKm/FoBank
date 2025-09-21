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

  // 더보기 상태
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

  // 보여줄 카드 리스트 (기본 5개, 더보기 누르면 전체)
  const displayedCards = showAll ? cardMockData : cardMockData.slice(0, 5);

  return (
    <SafeAreaView className={'flex-1 bg-white'} edges={['bottom']}>
      <ScrollView>
        <Section
          title={'September my-card spending'}
          titleTextClassName={'body-sm-regular'}
          childrenClassName={'mt-0'}
        >
          <View className={'flex gap-2'}>
            <Text className={'title-xl-bold'}>197,760 KRW</Text>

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
                  className={'ml-2'}
                />
              </Pressable>
            ))}

            {/* 더보기 버튼 */}
            {cardMockData.length > 5 && (
              <View className={'flex-1 items-center'}>
                <Pressable
                  onPress={() => setShowAll((prev) => !prev)}
                  className="flex w-3/5 items-center justify-center rounded-md border border-primaryBlue1 px-4 py-2"
                >
                  {showAll ? (
                    <Text className="body-xss-medium text-primaryBlue1">
                      접기 <Ionicons name={'chevron-up'} />
                    </Text>
                  ) : (
                    <Text className="body-xss-medium text-primaryBlue1">
                      더보기 <Ionicons name={'chevron-down'} />
                    </Text>
                  )}
                </Pressable>
              </View>
            )}
          </View>
        </Section>
      </ScrollView>

      {/* 설정 모달 */}
      <SettingModal isVisible={isModalVisible} onClose={closeMenuModal} setTitle={'카드 관리'}>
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
            <Text>카드 연결하기</Text>
          </View>
        </Pressable>
      </SettingModal>
    </SafeAreaView>
  );
}
