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

  const [showAll, setShowAll] = useState(false); // 더보기 상태 관리

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => setIsModalVisible(true)}>
          <Ionicons name="add-circle-outline" size={24} color="black" />
        </Pressable>
      ),
    });
  }, [navigation]);

  // 처음엔 5개만 보여주고, showAll=true면 전체
  const displayedAccounts = showAll ? accountMockData : accountMockData.slice(0, 5);

  return (
    <SafeAreaView className={'flex-1 bg-white'} edges={['bottom']}>
      <ScrollView>
        <Section
          title={'계좌, 현금 잔액'}
          titleTextClassName={'body-sm-regular'}
          childrenClassName={'mt-0'}
        >
          <View className={'flex gap-3'}>
            <Text className={'title-xl-bold'}>
              {accountMockData
                .reduce((sum, acc) => sum + Number(acc.acctBalance), 0)
                .toLocaleString('ko-KR')}{' '}
              KRW
            </Text>

            {displayedAccounts.map((accountMockData) => (
              <Pressable
                key={accountMockData.acctNo}
                onPress={() =>
                  router.push({
                    pathname: '/asset/my-account-detail/[id]',
                    params: { id: accountMockData.acctNo.toString() },
                  })
                }
              >
                <MyAssetItem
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

            {/* 더보기 버튼 */}
            {accountMockData.length > 5 && (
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
        <Section>
          <View className="flex-row items-center">
            {/* 심벌 영역 */}
            <View className="mr-3 h-12 w-12 items-center justify-center rounded-full bg-blue-100">
              <Ionicons name="card-outline" size={24} color="#2563eb" />
            </View>

            {/* 텍스트 영역 */}
            <View className="flex-1">
              <Text className="title-md-bold">카드 추천받으시겠어요?</Text>
              <Text className="text-gray-500 body-sm-regular">
                소비 패턴에 맞춰 맞춤형 카드 제안
              </Text>
            </View>

            {/* 액션 아이콘 */}
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </View>
        </Section>
      </ScrollView>

      {/* 설정 모달 */}
      <SettingModal isVisible={isMenuModal} onClose={closeMenuModal} setTitle={'계좌 관리'}>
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
            <Text>계좌 연결하기</Text>
          </View>
        </Pressable>
      </SettingModal>
    </SafeAreaView>
  );
}
