import { AntDesign, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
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
import { requirePinVerification } from '@/features/shared/utils/authRedirect';

/**
 *  데이터 분기 처리 로직 정리
 *
 * 1) isLoading === true
 *    → 로딩 스피너(IsLoading 컴포넌트) 노출
 *
 * 2) isError === true
 *    → 네트워크/서버 에러로 판단,
 *      "Failed to load ..." 메시지 노출
 *
 * 3) !data?.accounts.accounts.length / !data?.cards.cardList.length
 *    → 데이터 정상 조회되었으나 빈 배열 →
 *      "There are no linked ..." 메시지 노출
 *
 * 4) 위 조건 모두 아니면
 *    → 정상 데이터 렌더링
 */
export default function AssetMainPage() {
  const { data, isLoading, isError } = useMyAssetList({}, {});

  const [isMenuModalVisible, setIsMenuModalVisible] = useState(false);
  const closeMenuModal = () => setIsMenuModalVisible(false);

  const userName = useAuthStore.getState().user?.fullNm ?? 'User';

  const totalBalance =
    data?.accounts.accounts
      .map((a) => Number(a.acctBalance))
      .reduce((sum, cur) => sum + cur, 0)
      .toLocaleString('ko-KR') ?? 0;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        {/* 헤더 */}
        <MainHeader
          mainTitle={<Text className="title-xl-bold">Assets</Text>}
          icon={
            <Pressable onPress={() => setIsMenuModalVisible(true)}>
              <FontAwesome5 name="ellipsis-h" size={24} />
            </Pressable>
          }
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
              <Pressable
                className={'py-2 pl-10'}
                onPress={() => router.push('/asset/my-account/MyAccountPage')}
              >
                <AntDesign name="right" />
              </Pressable>
            </View>

            {isLoading ? (
              <View className="items-center justify-center py-6">
                <IsLoading />
              </View>
            ) : isError ? (
              <IsError content={'Failed to load accounts. Please try again.'} />
            ) : !data?.accounts.accounts.length ? (
              <IsError content={'There are no linked accounts.'} />
            ) : (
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
              <Pressable
                className={'py-2 pl-10'}
                onPress={() => router.push('/asset/my-card/MyCardPage')}
              >
                <AntDesign name="right" />
              </Pressable>
            </View>

            {isLoading ? (
              <View className="items-center justify-center py-6">
                <IsLoading />
              </View>
            ) : isError ? (
              <IsError content={'Failed to load cards. Please try again.'} />
            ) : !data?.cards.cardList.length ? (
              <IsError content={'There are no linked cards.'} />
            ) : (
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
                          style={{ width: 60, height: 40, resizeMode: 'contain' }}
                        />
                      }
                      title={card.cardNick}
                      amount={''}
                      className="ml-2"
                    />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* 자산 연결 모달 */}
      <SettingModal isVisible={isMenuModalVisible} onClose={closeMenuModal} setTitle="Link">
        {/* 계좌 연결 */}
        <Pressable
          onPress={() => {
            setIsMenuModalVisible(false);
            requirePinVerification('/asset/my-account-link/MyAccountLinkPage');
          }}
        >
          <View className="py-3">
            <Text>Link Account</Text>
          </View>
        </Pressable>

        {/* 카드 연결 */}
        <Pressable
          onPress={() => {
            setIsMenuModalVisible(false);
            requirePinVerification('/asset/my-card-link/MyCardLinkPage');
          }}
        >
          <View className="py-3">
            <Text>Link Card</Text>
          </View>
        </Pressable>
      </SettingModal>
    </SafeAreaView>
  );
}
