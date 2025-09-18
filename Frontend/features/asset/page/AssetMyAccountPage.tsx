import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { dummyAccountList } from '@/features/asset/api/accountData.mock';
import MyAccountItem from '@/features/asset/components/ui/MyAccountItem';
import Section from '@/features/shared/components/layout/section/Section';

const accountMockData = dummyAccountList.accounts.sort(
  (a, b) => Number(b.acctBalance) - Number(a.acctBalance),
); // 카드 더미 데이터

export default function AssetMyAccountPage() {
  return (
    <SafeAreaView className={'flex-1 bg-white'} edges={['bottom']}>
      <ScrollView>
        <Section
          title={'계좌, 현금 잔액'}
          titleTextClassName={'body-sm-regular'}
          childrenClassName={'mt-0'}
        >
          <View className={'flex gap-3'}>
            <Text className={'title-xl-bold'}>13,197,760 KRW</Text>

            {accountMockData.map((accountMockData) => (
              <Pressable
                key={accountMockData.acctNo}
                onPress={() =>
                  router.push({
                    pathname: '/asset/my-account-detail/[id]',
                    params: { id: accountMockData.acctNo.toString() },
                  })
                }
              >
                <MyAccountItem
                  image={
                    <Image
                      source={accountMockData.bank[0].bankLogoUrl!}
                      style={{ width: 50, height: 50, resizeMode: 'contain' }}
                    />
                  }
                  title={accountMockData.acctNick}
                  amount={`${Number(accountMockData.acctBalance).toLocaleString('ko-KR')} KRW`}
                />
              </Pressable>
            ))}
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}
