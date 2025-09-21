import { Ionicons } from '@expo/vector-icons';
import { router, useNavigation } from 'expo-router';
import React, { useLayoutEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { dummyAccountList } from '@/features/asset/api/accountData.mock';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import Section from '@/features/shared/components/layout/section/Section';
import SettingModal from '@/features/shared/components/layout/SettingModal';

const accountMockData = dummyAccountList.accounts.sort(
  (a, b) => Number(b.acctBalance) - Number(a.acctBalance),
);

export default function AssetMyAccountPage() {
  const navigation = useNavigation();
  const [isMenuModal, setIsModalVisible] = useState(false);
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

  const displayedAccounts = showAll ? accountMockData : accountMockData.slice(0, 5);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      <ScrollView>
        {/* Account List Section */}
        <Section title="Accounts & Cash Balance" titleTextClassName="body-sm-regular">
          <View className="flex gap-3">
            <Text className="title-xl-bold">
              {accountMockData
                .reduce((sum, acc) => sum + Number(acc.acctBalance), 0)
                .toLocaleString('ko-KR')}{' '}
              KRW
            </Text>

            {displayedAccounts.map((account) => (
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
                  image={
                    <Image
                      source={account.bank[0].bankLogoUrl!}
                      style={{ width: 50, height: 50, resizeMode: 'contain' }}
                    />
                  }
                  title={account.acctNick}
                  amount={`${Number(account.acctBalance).toLocaleString('ko-KR')} KRW`}
                />
              </Pressable>
            ))}

            {accountMockData.length > 5 && (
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
              <Text className="title-md-bold mb-2">See All Your Assets at a Glance</Text>
              <Text className="text-customGray1 body-sm-regular">
                Link your accounts from multiple banks to manage balances and transactions in one
                place. Save time, reduce fees, and maximize efficiency.
              </Text>
            </View>

            {/* Recommendation */}
            <View className="mb-10">
              <Text className="title-md-bold mb-2">Smarter with Recommended Accounts</Text>
              <Text className="text-customGray1 body-sm-regular">
                Separate your salary, daily expenses, and savings with the right account setup.
                Explore tailored account recommendations that fit your financial lifestyle.
              </Text>
            </View>

            {/* Financial Tips */}
            <View className={'mb-4'}>
              <Text className="title-md-bold mb-3">Financial Tips</Text>
              <View className={'rounded-xl bg-customGray3 p-4'}>
                <Text className="mb-1 text-customGray1 body-xs-regular">
                  • Split your salary into daily expenses and savings accounts.
                </Text>
                <Text className="mb-1 text-customGray1 body-xs-regular">
                  • Use checking accounts for short-term spending, and savings accounts for
                  long-term goals.
                </Text>
                <Text className="text-customGray1 body-xs-regular">
                  • Automate transfers to grow your savings with less effort.
                </Text>
              </View>
            </View>

            {/* CTA Button */}
            <View className="items-center">
              <Pressable
                onPress={() => router.push('/(tabs)/recommend/RecommendPage')}
                className="w-full flex-row items-center justify-center rounded-full bg-primaryBlue1 px-8 py-4 shadow-md"
              >
                <Ionicons name="star-outline" size={20} color="white" style={{ marginRight: 8 }} />
                <Text className="text-white body-md-bold">Get Account Recommendations</Text>
              </Pressable>
            </View>
          </View>
        </Section>
      </ScrollView>

      {/* Settings Modal */}
      <SettingModal isVisible={isMenuModal} onClose={closeMenuModal} setTitle="Account Settings">
        <Pressable
          onPress={() => {
            setIsModalVisible(false);
            router.push({
              pathname: '/payment/VerificationPage',
              params: {
                successRoute: '/asset/my-account-link/MyAccountLinkPage',
                from: 'assets',
              },
            });
          }}
        >
          <View className="py-3">
            <Text>Link New Account</Text>
          </View>
        </Pressable>
      </SettingModal>
    </SafeAreaView>
  );
}
