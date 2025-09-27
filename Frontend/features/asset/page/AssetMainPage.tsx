import { AntDesign, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState, useCallback } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import BankLogo from '@/features/asset/components/ui/BankLogo';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import { useMyAssetList } from '@/features/asset/hooks/useAccountQuery';
import type { Accounts } from '@/features/asset/types/account/myAcct.model';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import { requirePinVerification } from '@/features/shared/utils/authRedirect';
import { useUserInfoQuery } from '@/features/user/hooks/useUserInfo';

export default function AssetMainPage() {
  // ✅ 사용자 정보 쿼리
  const { data: userInfo, refetch } = useUserInfoQuery();

  // ✅ 자산 목록 쿼리
  const { data, isLoading, isError } = useMyAssetList({}, {});
  const [isMenuModalVisible, setIsMenuModalVisible] = useState(false);
  const closeMenuModal = () => setIsMenuModalVisible(false);

  // ✅ 유저 정보 상태
  const [userName, setUserName] = useState('User');
  const [mainAccountId, setMainAccountId] = useState<number | null>(null);
  const [mainCardId, setMainCardId] = useState<number | null>(null);

  // ✅ 화면 focus될 때마다 사용자 정보 refetch
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  // ✅ userInfo 갱신될 때마다 반영
  useEffect(() => {
    if (userInfo) {
      setUserName(userInfo.fullNm ?? 'User');
      setMainAccountId(userInfo.primaryAcctId ?? null);
      setMainCardId(userInfo.primaryCardId ?? null);
    }
  }, [userInfo]);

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

          {/* Account Section */}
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
                {!mainAccountId && (
                  <Pressable
                    onPress={() => router.push('/asset/my-account/MyAccountPage')}
                    className="mb-2 rounded-lg border border-dashed border-gray-400 bg-gray-50 p-3"
                  >
                    <Text className="text-center text-sm font-semibold text-gray-600">
                      Set your Main Account →
                    </Text>
                  </Pressable>
                )}

                {data.accounts.accounts.slice(0, 3).map((account: Accounts) => {
                  const isMain = mainAccountId && account.acctId === mainAccountId;
                  return (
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
                        title={
                          <View className="flex-row items-center gap-2">
                            <Text
                              className="text-black body-sm-bold"
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {account.acctNick || account.acctPrdNmEn}
                            </Text>
                            {isMain && (
                              <View className="rounded-full bg-primaryBlue1 px-2 py-0.5">
                                <Text className="text-xs font-bold text-white">Main</Text>
                              </View>
                            )}
                          </View>
                        }
                        amount={
                          <Text
                            className="text-base font-bold text-gray-900"
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            {`${Number(account.acctBalance).toLocaleString('ko-KR')} KRW`}
                          </Text>
                        }
                        className={`${
                          isMain
                            ? 'border-2 border-primaryBlue1 bg-blue-50'
                            : 'border border-gray-100 bg-white'
                        } rounded-xl px-4 py-3`}
                      />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          {/* Card Section */}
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
                {!mainCardId && (
                  <Pressable
                    onPress={() => router.push('/asset/my-card/MyCardPage')}
                    className="mb-2 rounded-lg border border-dashed border-gray-400 bg-gray-50 p-3"
                  >
                    <Text className="text-center text-sm font-semibold text-gray-600">
                      Set your Main Card →
                    </Text>
                  </Pressable>
                )}

                {data.cards.cardList.slice(0, 3).map((card) => {
                  const isMain = mainCardId && card.cardId === mainCardId;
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
                            style={{ width: 60, height: 40, resizeMode: 'contain' }}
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
                        className={`ml-2 px-4 py-3 ${
                          isMain
                            ? 'rounded-xl border-2 border-primaryBlue1 bg-blue-50'
                            : 'rounded-xl border border-gray-100 bg-white'
                        }`}
                      />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* 자산 연결 모달 */}
      <SettingModal isVisible={isMenuModalVisible} onClose={closeMenuModal} setTitle="Link">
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

        <Pressable
          onPress={() => {
            setIsMenuModalVisible(false);
            requirePinVerification('/user/ConnectAllAssetsPage');
          }}
        >
          <View className="py-3">
            <Text>테스트 링크</Text>
          </View>
        </Pressable>
      </SettingModal>
    </SafeAreaView>
  );
}
