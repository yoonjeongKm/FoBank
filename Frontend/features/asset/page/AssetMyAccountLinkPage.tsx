import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { dummyAccountList } from '@/features/asset/api/accountData.mock';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import Section from '@/features/shared/components/layout/section/Section';

export default function AssetMyAccountLinkPage() {
  // 더미 계좌 데이터 (잔액 기준 내림차순 정렬)
  const accountMockData = dummyAccountList.accounts.sort(
    (a, b) => Number(b.acctBalance) - Number(a.acctBalance),
  );

  // 더보기 상태 관리 (기본은 5개만 표시)
  const [showAll, setShowAll] = useState(false);

  // 표시할 계좌 데이터 (5개 또는 전체)
  const displayedAccounts = showAll ? accountMockData : accountMockData.slice(0, 5);

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
      {/* 전체 페이지 레이아웃 (하단 버튼 포함) */}
      <DetailLayout buttonText={'Link Account'} onPress={() => console.log('연동하기')}>
        <ScrollView className="flex">
          {/* 계좌 목록 섹션 */}
          <Section className="px-6">
            <Text className="mb-4 text-black title-xl-bold">Available Accounts</Text>

            <View className="flex gap-2">
              {/* 계좌 리스트 출력 */}
              {displayedAccounts.map((account) => (
                <Pressable
                  key={account.acctNo}
                  onPress={() => console.log('✅ 선택:', account.acctNo)}
                >
                  <MyAssetItem
                    image={
                      <Image
                        source={account.bank[0].bankLogoUrl!}
                        style={{ width: 40, height: 40, resizeMode: 'contain' }}
                      />
                    }
                    title={`${account.acctPrdNm}`}
                    amount={`${account.acctNo}`}
                  />
                </Pressable>
              ))}
            </View>

            {/* 더보기 / 접기 버튼 */}
            {accountMockData.length > 5 && (
              <View className="mt-4 flex items-center">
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
          </Section>

          {/* 계좌 연동 안내 섹션 */}
          <Section className="px-6">
            {/* 제목 및 설명 */}
            <View className="mb-6">
              <Text className="text-black body-md-bold">Link Your Bank Account</Text>
              <Text className="mt-2 text-base text-customGray1">
                Import your bank accounts under your name and manage them all in one place.
              </Text>
            </View>

            {/* 연동 시 제공 기능 */}
            <View className="mb-6 rounded-xl bg-customGray3 px-5 py-6">
              <Text className="mb-3 text-black body-sm-bold">What you can do after linking</Text>
              <Text className="leading-6 text-customGray1 body-xs-regular">
                • View balances and transaction history across all accounts{'\n'}• Set a main
                account for easy transfers{'\n'}• Manage linked cards and accounts together
              </Text>
            </View>

            {/* 보안 안내 문구 */}
            <View className="mb-6">
              <Text className="leading-6 text-customGray1 body-xs-regular">
                Your account information will never be collected without your consent.{'\n'}
                All data is securely encrypted and protected.
              </Text>
            </View>
          </Section>
        </ScrollView>
      </DetailLayout>
    </SafeAreaView>
  );
}
