import { AntDesign } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { dummyAccountList } from '@/features/asset/api/accountData.mock';
import { dummyCardList } from '@/features/asset/api/cardData.mock';
import MyAccountItem from '@/features/asset/components/ui/MyAccountItem';
import Section from '@/features/shared/components/layout/section/Section';

const accountMockData = dummyAccountList.accounts.sort(
  (a, b) => Number(b.acctBalance) - Number(a.acctBalance),
); // 카드 더미 데이터
const cardMockData = dummyCardList.cardList;

export default function AssetMyCardPage() {
  return (
    <SafeAreaView className={'flex-1 bg-white'} edges={['bottom']}>
      <ScrollView>
        <Section
          title={'September card spending'}
          titleTextClassName={'body-sm-regular'}
          childrenClassName={'mt-0'}
        >
          <View className={'flex gap-2'}>
            <Text className={'title-xl-bold'}>197,760 KRW</Text>

            {cardMockData.slice(0, 5).map((cardMockDatum) => (
              <Pressable
                key={cardMockDatum.cardNo} // ✅ key는 최상위인 Pressable에
                onPress={() =>
                  router.push({
                    pathname: '/asset/card-detail/[id]',
                    params: { id: cardMockDatum.cardNo.toString() },
                  })
                }
              >
                <MyAccountItem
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
          </View>
        </Section>
        <View>
          <View className={'px-4 pt-4'}>
            <Text className={'body-sm-regular'}>Total Credit Card Bill</Text>
            <Text className={'title-xl-bold'}>1,552,160 KRW</Text>
          </View>
          <Section
            title={'Payment due on September 25'}
            titleStyleClassName={'text-customGray1 body-md-bold border-b border-customGray1 py-1'}
            titleTextClassName={'text-customGray1 body-md-bold'}
            rightIcon={
              <Pressable onPress={() => router.push('/test/TestPage')}>
                <AntDesign name={'right'}></AntDesign>
              </Pressable>
            }
          >
            <View className={'flex gap-2 py-3'}>
              {accountMockData.slice(0, 5).map((accountMockDatum) => (
                <MyAccountItem
                  key={accountMockDatum.acctNo}
                  image={
                    accountMockDatum.bank?.[0]?.bankLogoUrl ? (
                      <Image source={accountMockDatum.bank[0].bankLogoUrl} />
                    ) : null
                  }
                  title={accountMockDatum.acctPrdNm}
                  amount={`${Number(accountMockDatum.acctBalance).toLocaleString('ko-KR')} KRW`}
                />
              ))}
            </View>
          </Section>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
