import { Ionicons } from '@expo/vector-icons';
import { router, useNavigation } from 'expo-router';
import React, { useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BankLogo from '@/features/asset/components/ui/BankLogo';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import { useMyAccountList } from '@/features/asset/hooks/useAccountQuery';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import { requirePinVerification } from '@/features/shared/utils/authRedirect';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import { useAuthStore } from '@/features/shared/store/authStore';

export default function AssetMyAccountPage() {
  const navigation = useNavigation();
  const [isMenuModal, setIsModalVisible] = useState(false);
  const closeMenuModal = () => setIsModalVisible(false);

  const [showAll, setShowAll] = useState(false);

  const { data, isLoading, isError } = useMyAccountList({});

  const accountSortList = data?.accounts ?? [];

  // ✅ 주계좌 ID
  const mainAccountId = useAuthStore.getState().user?.primaryAcctId;

  // 상단 오른쪽 + 아이콘
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => setIsModalVisible(true)}>
          <Ionicons name="add-circle-outline" size={24} color="black" />
        </Pressable>
      ),
    });
  }, [navigation]);

  const displayedAccounts = showAll ? accountSortList : accountSortList.slice(0, 5);

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['bottom']}>
      <ScrollView className="p-4">
        {/* Account List Section */}
        <View
          className="mb-6 rounded-3xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          {isLoading ? (
            <IsLoading />
          ) : isError ? (
            <IsError content={'Failed to load accounts. Please try again.'} />
          ) : accountSortList.length === 0 ? (
            <IsError content={'There are no linked accounts.'} />
          ) : (
            <View className="flex gap-4">
              {/* Total Balance */}
              <View className="mb-2">
                <Text className="text-customGray1 body-sm-medium">Total Balance</Text>
                <Text className="mt-1 text-gray-900 title-xl-bold">
                  {displayedAccounts
                    .reduce((sum, acc) => sum + Number(acc.acctBalance), 0)
                    .toLocaleString('ko-KR')}{' '}
                  KRW
                </Text>
              </View>

              {/* Account List */}
              {displayedAccounts.map((account) => {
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
                      image={<BankLogo url={account.bank?.bankLogoUrl} size={25} />}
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
                      amount={`${Number(account.acctBalance).toLocaleString('ko-KR')} KRW`}
                      className={`rounded-xl px-4 py-3 ${
                        isMain
                          ? 'border-2 border-primaryBlue1 bg-blue-50'
                          : 'border border-gray-100 bg-gray-50'
                      }`}
                    />
                  </Pressable>
                );
              })}

              {/* Show More / Show Less */}
              {accountSortList.length > 5 && (
                <View className="mt-2 flex-1 items-center">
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
          )}
        </View>

        {/* Info / Recommendation Section */}
        <View
          className="mb-6 rounded-3xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          {/* Overview */}
          <View className="mb-8">
            <Text className="title-md-bold mb-2">See All Your Assets at a Glance</Text>
            <Text className="text-customGray1 body-sm-regular">
              Link your accounts from multiple banks to manage balances and transactions in one
              place. Save time, reduce fees, and maximize efficiency.
            </Text>
          </View>

          {/* Recommendation */}
          <View className="mb-8">
            <Text className="title-md-bold mb-2">Smarter with Recommended Accounts</Text>
            <Text className="text-customGray1 body-sm-regular">
              Separate your salary, daily expenses, and savings with the right account setup.
              Explore tailored account recommendations that fit your financial lifestyle.
            </Text>
          </View>

          {/* Financial Tips */}
          <View>
            <Text className="title-md-bold mb-3">Financial Tips</Text>
            <View className="rounded-xl bg-customGray3 p-4">
              <Text className="mb-1 text-customGray1 body-xs-regular">
                • Split your salary into daily expenses and savings accounts.
              </Text>
              <Text className="mb-1 text-customGray1 body-xs-regular">
                • Use checking accounts for short-term spending, and savings accounts for long-term
                goals.
              </Text>
              <Text className="text-customGray1 body-xs-regular">
                • Automate transfers to grow your savings with less effort.
              </Text>
            </View>
          </View>
        </View>

        {/* CTA Button */}
        <View className="mb-10 items-center">
          <Pressable
            onPress={() => router.push('/(tabs)/recommend/RecommendPage')}
            className="w-full flex-row items-center justify-center rounded-full bg-primaryBlue1 px-8 py-4 shadow-md"
          >
            <Ionicons name="star-outline" size={20} color="white" style={{ marginRight: 8 }} />
            <Text className="text-white body-md-bold">Get Account Recommendations</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Settings Modal */}
      <SettingModal isVisible={isMenuModal} onClose={closeMenuModal} setTitle="Account Settings">
        <Pressable
          onPress={() => {
            setIsModalVisible(false);
            requirePinVerification('/asset/my-account-link/MyAccountLinkPage');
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
