import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BankLogo from '@/features/asset/components/ui/BankLogo';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import { useAvailableAccountList, useLinkingAccount } from '@/features/asset/hooks/useAccountQuery';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';

export default function AssetMyAccountLinkPage() {
  const { data, isLoading, isError } = useAvailableAccountList();
  const [showAll, setShowAll] = useState(false);
  const [isSuccessModal, setIsSuccessModal] = useState(false);

  const displayedAccounts = showAll ? data : data?.slice(0, 5);
  const linkingAccountMutation = useLinkingAccount();

  // 버튼 텍스트와 동작 분기
  const isEmptyOrError = isError || (data?.length ?? 0) === 0;
  const buttonText = isEmptyOrError ? 'Go Back' : 'Link Account';
  const buttonAction = isEmptyOrError
    ? () => router.push('/asset/my-account/MyAccountPage')
    : () =>
        linkingAccountMutation.mutate(undefined, {
          onSuccess: () => {
            setIsSuccessModal(true);
          },
        });

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-gray-50">
      <DetailLayout buttonText={buttonText} onPress={buttonAction}>
        <ScrollView className="flex gap-6 p-4">
          {/*  계좌 목록 섹션 */}
          <View
            className="flex-1 rounded-3xl bg-white p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 6,
              elevation: 2,
            }}
          >
            <Text className="mb-4 text-gray-900 title-lg-bold">Available Accounts</Text>

            <View className="flex gap-3">
              {/* 로딩 */}
              {isLoading && <IsLoading />}

              {/* 에러 */}
              {!isLoading && isError && (
                <IsError content="Failed to load available accounts. Please try again." />
              )}

              {/* 데이터 없음 */}
              {!isLoading && !isError && (data?.length ?? 0) === 0 && (
                <IsError content="No accounts available for linking." />
              )}

              {/* 정상 */}
              {!isLoading && !isError && (data?.length ?? 0) > 0 && (
                <>
                  {displayedAccounts?.map((account) => (
                    <Pressable
                      key={account.acctNo}
                      onPress={() => console.log('✅ 선택:', account.acctNo)}
                    >
                      <MyAssetItem
                        image={<BankLogo url={account.bankLogoUrl} size={50} />}
                        title={account.acctPrdNmEn}
                        amount=""
                        className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
                      />
                    </Pressable>
                  ))}

                  {/* 더보기 버튼 */}
                  {data!.length > 5 && (
                    <View className="mt-4 items-center">
                      <Pressable
                        onPress={() => setShowAll((prev) => !prev)}
                        className="flex w-1/2 items-center justify-center rounded-full border border-primaryBlue1 px-4 py-2"
                      >
                        <Text className="body-xss-medium text-primaryBlue1">
                          {showAll ? 'Show Less ▲' : 'Show More ▼'}
                        </Text>
                      </Pressable>
                    </View>
                  )}
                </>
              )}
            </View>
          </View>

          {/*  계좌 연동 안내 섹션 */}
          <View
            className="mt-4 flex-1 rounded-3xl bg-white p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 6,
              elevation: 2,
            }}
          >
            <Text className="mb-3 text-gray-900 title-lg-bold">Link Your Bank Account</Text>
            <Text className="mb-6 text-customGray1 body-sm-regular">
              Import your bank accounts under your name and manage them all in one place.
            </Text>

            <View className="mb-6 rounded-xl bg-customGray3 px-5 py-6">
              <Text className="mb-3 text-black body-sm-bold">What you can do after linking</Text>
              <Text className="leading-6 text-customGray1 body-xs-regular">
                • View balances and transaction history across all accounts{'\n'}• Set a main
                account for easy transfers{'\n'}• Manage linked cards and accounts together
              </Text>
            </View>

            <Text className="leading-6 text-customGray1 body-xs-regular">
              Your account information will never be collected without your consent.{'\n'}
              All data is securely encrypted and protected.
            </Text>
          </View>
        </ScrollView>
      </DetailLayout>

      {/*  성공 모달 */}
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
