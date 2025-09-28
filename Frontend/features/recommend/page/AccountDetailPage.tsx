import React from 'react';
import { Linking, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BankLogo from '@/features/asset/components/ui/BankLogo';
import InfoRow from '@/features/recommend/components/ui/InfoRow';
import { useAccountPrdDetail } from '@/features/recommend/hooks/usePrdAccountQuery';
import type { AccountPrdItemDetailProps } from '@/features/recommend/types/account/accountPrd.props';
import type { GetAccountPrdListResponse } from '@/features/recommend/types/account/accountPrd.response.dto';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import queryClient from '@/features/shared/providers/QueryProvider';

export default function AccountDetailPage({ acctPrdId }: AccountPrdItemDetailProps) {
  // 모든 가능한 캐시 키에서 데이터를 찾기
  const findAcctUniqueNo = () => {
    const queryCache = queryClient.getQueryCache();
    const queries = queryCache.findAll({
      queryKey: ['account', 'list'],
      exact: false,
    });

    // 모든 캐시된 계좌 목록 데이터에서 해당 acctPrdId 찾기
    for (const query of queries) {
      const data = query.state.data as GetAccountPrdListResponse['data'];
      if (data?.acctPrdList) {
        const foundAccount = data.acctPrdList.find((prd) => prd.acctPrdId === acctPrdId);
        if (foundAccount) {
          return foundAccount.acctPrdUniqueNo;
        }
      }
    }

    return null;
  };

  const acctUniqueNo = findAcctUniqueNo();

  const { data, isLoading, isError } = useAccountPrdDetail(acctUniqueNo || '');

  if (isLoading) {
    return (
      <DetailLayout buttonText="Loading..." onPress={() => {}}>
        <SafeAreaView className={'flex-1 items-center justify-center'}>
          <IsLoading />
        </SafeAreaView>
      </DetailLayout>
    );
  }

  if (!acctUniqueNo) {
    return (
      <DetailLayout buttonText="Go Back" onPress={() => {}}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-lg font-semibold text-gray-700">계좌 정보를 찾을 수 없습니다.</Text>
          <Text className="mt-2 text-sm text-gray-500">
            목록 페이지로 돌아가서 다시 시도해주세요.
          </Text>
        </View>
      </DetailLayout>
    );
  }

  if (isError || !data) {
    return (
      <DetailLayout buttonText="Retry" onPress={() => {}}>
        <IsError />
      </DetailLayout>
    );
  }

  return (
    <DetailLayout
      buttonText="Apply for Account"
      onPress={() => {
        if (data.acctCreateUrl) {
          Linking.openURL(data.acctCreateUrl).catch((err) =>
            console.error('Failed to open link:', err),
          );
        }
      }}
    >
      <View className="gap-4">
        {/* Top account info card */}
        <View
          className="mx-2 mt-4 rounded-3xl border border-gray-100 bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <View className="flex items-center gap-4">
            {/* 은행 로고 */}
            <BankLogo url={data.bank?.bankLogoUrl} size={100} />

            {/* 은행명 + 상품명 */}
            <View className="flex-1 items-center">
              <Text className="text-gray-900 title-xl-bold">{data.bank?.bankNmEn}</Text>
              <Text
                className="mt-2 text-center text-lg font-semibold text-gray-800"
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {data.acctNm}
              </Text>
            </View>
          </View>
        </View>

        {/* Detail info card */}
        <View
          className="mx-2 rounded-2xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          {/* 금리 정보 */}
          <View className="mb-6">
            <Text className="mb-4 text-lg font-bold text-gray-900">Interest Rates</Text>
            <InfoRow label="Maximum Rate" value={`${data.maxInterRate}%`} />
            <InfoRow
              label="Base Rate (60 months)"
              value={`${data.basisInterRate}%`}
              withBorder={false}
            />
          </View>

          {/* 가입 대상 */}
          {data.eligibilityCriteria && (
            <View className="mb-6">
              <Text className="mb-4 text-lg font-bold text-gray-900">Eligibility</Text>
              <Text className="text-sm text-gray-700">{data.eligibilityCriteria}</Text>
            </View>
          )}

          {/* 상품 설명 */}
          {data.acctPrdInterRateDscrpt && (
            <View>
              <Text className="mb-4 text-lg font-bold text-gray-900">Product Information</Text>
              <Text className="text-sm text-gray-700">{data.acctPrdInterRateDscrpt}</Text>
            </View>
          )}
        </View>
      </View>
    </DetailLayout>
  );
}
