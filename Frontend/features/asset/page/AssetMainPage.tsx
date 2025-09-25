import { AntDesign, FontAwesome5 } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BankLogo from '@/features/asset/components/ui/BankLogo';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import { useMyAssetList } from '@/features/asset/hooks/useAccountQuery';
import type { Accounts } from '@/features/asset/types/account/myAcct.model';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import { useAuthStore } from '@/features/shared/store/authStore';

// 더미 데이터 총액

export default function AssetMainPage() {
  const [isMenuModalVisible, setIsMenuModalVisible] = useState(false);
  const closeMenuModal = () => setIsMenuModalVisible(false);
  const userName = useAuthStore.getState().user?.fullNm ?? 'User';
  const { data, isLoading, isError } = useMyAssetList({}, {});
  const totalBalance =
    data?.accounts.accounts
      .map((a) => Number(a.acctBalance))
      .reduce((sum, cur) => sum + cur, 0)
      .toLocaleString('ko-KR') ?? 0;

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <ScrollView className="flex-1">
        {/* 헤더 */}
        <MainHeader
          mainTitle={<Text className="title-xl-bold">Assets</Text>}
          icon={
            <Pressable onPress={() => setIsMenuModalVisible(true)}>
              <FontAwesome5 name="ellipsis-h" size={24} />
            </Pressable>
          }
          onPress={() => router.push('/test/TestPage')}
        />

        <View className="gap-4 px-3 pb-6">
          {/* 자산 개요 카드 */}
          <View
            className="rounded-3xl bg-white p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <Text className="mb-2 text-gray-500 body-md-bold">{userName}</Text>
            <Text className="text-primaryBlue1 title-xl-bold">{totalBalance} KRW</Text>
          </View>

          {/* Account Section 카드 */}
          <View
            className="rounded-3xl bg-white p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-gray-900">Accounts</Text>
              <Pressable onPress={() => router.push('/asset/my-account/MyAccountPage')}>
                <AntDesign name="right" />
              </Pressable>
            </View>

            {isLoading ? (
              <View className="items-center justify-center py-6">
                <ActivityIndicator size="large" color="#007AFF" />
              </View>
            ) : isError ? (
              <IsError />
            ) : data?.accounts.accounts.length ? (
              <View className="gap-3">
                {data.accounts.accounts.slice(0, 5).map((account: Accounts) => (
                  <Pressable
                    key={account.acctNo}
                    onPress={() =>
                      router.push({
                        pathname: '/asset/my-account-detail/[id]',
                        params: { id: account.acctNo.toString() },
                      })
                    }
                  >
                    <MyAssetItem
                      image={<BankLogo url={account.bank?.bankLogoUrl ?? null} size={40} />}
                      title={account.acctNick || account.acctPrdNmEn}
                      amount={`${Number(account.acctBalance).toLocaleString('ko-KR')} KRW`}
                    />
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text className="py-6 text-center text-gray-500">No accounts available</Text>
            )}
          </View>

          {/* Card Section 카드 */}
          <View
            className="rounded-3xl bg-white p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-gray-900">Cards</Text>
              <Pressable onPress={() => router.push('/asset/my-card/MyCardPage')}>
                <AntDesign name="right" />
              </Pressable>
            </View>

            {isLoading ? (
              <IsLoading />
            ) : isError ? (
              <IsError />
            ) : data?.cards.cardList.length ? (
              <View className="gap-3">
                {data.cards.cardList.slice(0, 5).map((card) => (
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
                      amount={''}
                      className="ml-2"
                    />
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text className="py-6 text-center text-gray-500">No cards available</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* 자산 연결 모달 */}
      <SettingModal
        isVisible={isMenuModalVisible}
        onClose={closeMenuModal}
        setTitle="자산 연결하기"
      >
        {/* 계좌 연결 */}
        <Pressable
          onPress={() => {
            setIsMenuModalVisible(false);
            router.push({
              pathname: '/payment/VerificationPage',
              params: {
                successRoute: '/asset/my-account-link/MyAccountLinkPage',
                from: 'tabs',
              },
            });
          }}
        >
          <View className="py-3">
            <Text>계좌 연결하기</Text>
          </View>
        </Pressable>

        {/* 카드 연결 */}
        <Pressable
          onPress={() => {
            setIsMenuModalVisible(false);
            router.push({
              pathname: '/payment/VerificationPage',
              params: {
                successRoute: '/asset/my-card-link/MyCardLinkPage',
                from: 'tabs',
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
