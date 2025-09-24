import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BankLogo from '@/features/asset/components/ui/BankLogo';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import { useAvailableAccountList, useLinkingAccount } from '@/features/asset/hooks/useAccountQuery';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import Section from '@/features/shared/components/layout/section/Section';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';

export default function AssetMyAccountLinkPage() {
  const { data, isLoading, isError } = useAvailableAccountList();

  // 더보기 상태 관리 (기본은 5개만 표시)
  const [showAll, setShowAll] = useState(false);

  const [isSuccessModal, setIsSuccessModal] = useState(false);

  // 표시할 계좌 데이터 (5개 또는 전체)
  const displayedAccounts = showAll ? data : data?.slice(0, 5);
  const linkingAccountMutation = useLinkingAccount();

  // 버튼 텍스트 & 액션 분기
  const isEmptyOrError = isError || (data?.length ?? 0) === 0;
  const buttonText = isEmptyOrError ? 'Go Back' : 'Link Account';
  const buttonAction = isEmptyOrError
    ? () => router.push('/asset/my-account/MyAccountPage')
    : () =>
        linkingAccountMutation.mutate(undefined, {
          onSuccess: (res) => {
            console.log('✅ 계좌 연결 성공', res);
            setIsSuccessModal(true); // ✅ 성공 모달 열기
          },
          onError: (err) => console.error('❌ 계좌 연결 실패', err),
        });

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
      <DetailLayout buttonText={buttonText} onPress={buttonAction}>
        <ScrollView className="flex">
          {/* 계좌 목록 섹션 */}
          <Section className="px-6">
            <Text className="mb-4 text-black title-xl-bold">Available Accounts</Text>

            <View className="flex gap-2">
              {isLoading ? (
                <IsLoading />
              ) : isError ? (
                <IsError />
              ) : (data?.length ?? 0) === 0 ? (
                <IsError content="No available accounts." />
              ) : (
                displayedAccounts?.map((account) => (
                  <Pressable
                    key={account.acctNo}
                    onPress={() => console.log('✅ 선택:', account.acctNo)}
                  >
                    <MyAssetItem
                      image={<BankLogo url={account.bankLogoUrl} size={50} />}
                      title={account.acctPrdNmEn}
                      amount={account.acctNo}
                    />
                  </Pressable>
                ))
              )}
            </View>

            {/* 더보기 / 접기 버튼 */}
            {Array.isArray(data) && data.length > 5 && (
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
            <View className="mb-6">
              <Text className="text-black body-md-bold">Link Your Bank Account</Text>
              <Text className="mt-2 text-base text-customGray1">
                Import your bank accounts under your name and manage them all in one place.
              </Text>
            </View>

            <View className="mb-6 rounded-xl bg-customGray3 px-5 py-6">
              <Text className="mb-3 text-black body-sm-bold">What you can do after linking</Text>
              <Text className="leading-6 text-customGray1 body-xs-regular">
                • View balances and transaction history across all accounts{'\n'}• Set a main
                account for easy transfers{'\n'}• Manage linked cards and accounts together
              </Text>
            </View>

            <View className="mb-6">
              <Text className="leading-6 text-customGray1 body-xs-regular">
                Your account information will never be collected without your consent.{'\n'}
                All data is securely encrypted and protected.
              </Text>
            </View>
          </Section>
        </ScrollView>
      </DetailLayout>

      <AlertModal
        isVisible={isSuccessModal}
        onClose={() => setIsSuccessModal(false)}
        title="Success"
        variant="single-confirm-btn"
        confirmText="OK"
        onConfirm={() => {
          setIsSuccessModal(false);
          router.back();
        }}
      >
        <Text className="px-2">Your account has been successfully linked.</Text>
      </AlertModal>
    </SafeAreaView>
  );
}
