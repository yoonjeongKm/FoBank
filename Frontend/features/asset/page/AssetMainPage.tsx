import { AntDesign, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FoFoImage from '@/assets/png/FoFoQue.png';
import { dummyAccountList } from '@/features/asset/api/accountData.mock';
import BankLogo from '@/features/asset/components/ui/BankLogo';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import { useMyAssetList } from '@/features/asset/hooks/useAccountQuery';
import type { Accounts } from '@/features/asset/types/account/myAcct.model';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import Section from '@/features/shared/components/layout/section/Section';
import SettingModal from '@/features/shared/components/layout/SettingModal';

// 더미 데이터 총액
const totalBalance = dummyAccountList.totalBalance.toLocaleString('ko-KR');

export default function AssetMainPage() {
  const [isMenuModalVisible, setIsMenuModalVisible] = useState(false);
  const closeMenuModal = () => setIsMenuModalVisible(false);

  const { data, isLoading, isError } = useMyAssetList({}, {});

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScrollView>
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

        {/* 자산 개요 */}
        <Section title="My Overview">
          <Text className="text-customGray1 body-md-bold">Net Assets of Hong Gil-dong</Text>
          <Text className="text-primaryBlue1 title-xl-bold">{totalBalance} KRW</Text>
        </Section>

        {/* Account Section */}
        <Section
          title="Account"
          titleStyleClassName="text-customGray1 body-md-bold border-b border-customGray1 py-1"
          titleTextClassName="text-customGray1 body-md-bold"
          rightIcon={
            <Pressable onPress={() => router.push('/asset/my-account/MyAccountPage')}>
              <AntDesign name="right" />
            </Pressable>
          }
          className="pt-2"
        >
          {isLoading ? (
            <View className="flex-1 items-center justify-center py-6">
              <ActivityIndicator size="large" color="#007AFF" />
            </View>
          ) : isError ? (
            <View className="flex-1 items-center justify-center py-6">
              <Image
                source={FoFoImage}
                style={{ width: 150, height: 150, resizeMode: 'contain' }}
              />
              <Text className="mt-4 text-customGray1">Failed to load accounts</Text>
            </View>
          ) : data?.accounts.accounts.length ? (
            <View className="flex gap-2 py-3">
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
                    title={account.acctPrdNmEn}
                    amount={`${Number(account.acctBalance).toLocaleString('ko-KR')} KRW`}
                  />
                </Pressable>
              ))}
            </View>
          ) : (
            <View className="flex-1 items-center justify-center py-6">
              <Text className="text-customGray1">No accounts available</Text>
            </View>
          )}
        </Section>

        {/* Card Section */}
        <Section
          title="Card"
          titleStyleClassName="text-customGray1 body-md-bold border-b border-customGray1 py-1"
          titleTextClassName="text-customGray1 body-md-bold"
          rightIcon={
            <Pressable onPress={() => router.push('/asset/my-card/MyCardPage')}>
              <AntDesign name="right" />
            </Pressable>
          }
          className="pt-2"
        >
          {isLoading ? (
            <View className="flex-1 items-center justify-center py-6">
              <ActivityIndicator size="large" color="#007AFF" />
            </View>
          ) : isError ? (
            <View className="flex-1 items-center justify-center py-6">
              <Image
                source={FoFoImage}
                style={{ width: 150, height: 150, resizeMode: 'contain' }}
              />
              <Text className="mt-4 text-customGray1">Failed to load cards</Text>
            </View>
          ) : data?.cards.cardList.length ? (
            <View className="flex gap-2 py-3">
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
                    amount={card.wthdDate}
                    className="ml-2"
                  />
                </Pressable>
              ))}
            </View>
          ) : (
            <View className="flex-1 items-center justify-center py-6">
              <Text className="text-customGray1">No cards available</Text>
            </View>
          )}
        </Section>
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
