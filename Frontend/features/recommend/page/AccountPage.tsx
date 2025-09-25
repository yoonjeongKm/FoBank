import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import BankLogo from '@/features/asset/components/ui/BankLogo';
import RateFilter from '@/features/asset/components/ui/RateFilter';
import CategoriesSection from '@/features/recommend/components/layout/CategoriesSection';
import { bankCategories } from '@/features/recommend/constants/cardPrdCategory';
import { useAccountPrdList } from '@/features/recommend/hooks/usePrdAccountQuery';
import type { AcctProduct } from '@/features/recommend/types/account/accountPrd.model';
import type { GetAccountPrdListRequest } from '@/features/recommend/types/account/accountPrd.request.dto';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';

const CATEGORIES = bankCategories;

export default function AccountPrdListPage() {
  const [params, setParams] = useState<GetAccountPrdListRequest>({
    bankCode: '',
    rate: '0,4',
    page: 1,
    size: 100,
  });

  const { data, isLoading, isError } = useAccountPrdList(params);
  const prdList = data?.acctPrdList;

  const [showFilters, setShowFilters] = useState(false);

  const handleRateChange = useCallback((range: [number, number]) => {
    const rateParam = `${range[0]},${range[1]}`;

    setParams((prev) => ({
      ...prev,
      rate: rateParam,
      page: 1,
    }));
  }, []);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <IsLoading />
      </View>
    );
  }

  if (isError) {
    return <IsError />;
  }

  return (
    <View className="flex-1 bg-white">
      <Pressable className="items-end px-4 py-2" onPress={() => setShowFilters((prev) => !prev)}>
        <Ionicons
          name={showFilters ? 'close-outline' : 'options-outline'}
          size={24}
          color={colors.primaryBlue1}
        />
      </Pressable>

      {showFilters && (
        <View className="mx-2 mb-2 rounded-2xl border border-gray-200 bg-white">
          <RateFilter onChange={handleRateChange} />

          <CategoriesSection
            title="Bank Categories"
            categories={CATEGORIES}
            selectedCategory={
              params.bankCode
                ? CATEGORIES.find((cat) => cat.id.toString().padStart(3, '0') === params.bankCode)
                    ?.id
                : undefined
            }
            onSelectCategory={(id) => {
              const currentBankCode = params.bankCode;
              const formattedId = id.toString().padStart(3, '0');

              if (currentBankCode === formattedId) {
                setParams((prev) => ({
                  ...prev,
                  bankCode: '',
                  page: 1,
                }));
              } else {
                setParams((prev) => ({
                  ...prev,
                  bankCode: formattedId,
                  page: 1,
                }));
              }
            }}
          />
        </View>
      )}

      <ScrollView className="bg-white">
        {/* Filter status */}
        {(params.bankCode || (params.rate && params.rate !== '0,4')) && (
          <View className="mx-4 mb-3 rounded-xl bg-blue-50 p-3">
            <Text className="mb-2 text-sm font-semibold text-blue-800">Applied Filters:</Text>
            <View className="flex-row flex-wrap gap-2">
              {params.bankCode && (
                <View className="rounded-lg bg-blue-500 px-3 py-1">
                  <Text className="text-xs font-medium text-white">
                    {
                      CATEGORIES.find(
                        (cat) => cat.id.toString().padStart(3, '0') === params.bankCode,
                      )?.engName
                    }
                  </Text>
                </View>
              )}
              {params.rate && params.rate !== '0,4' && (
                <View className="rounded-lg bg-blue-500 px-3 py-1">
                  <Text className="text-xs font-medium text-white">
                    Interest: {params.rate.split(',').join(' ~ ')}%
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        <View className="mt-4 gap-5 px-2 pb-5">
          {prdList?.map((account: AcctProduct) => (
            <AccountPrdItem key={account.acctPrdId} account={account} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// ==============================
// Single Account Card Component
// ==============================
function AccountPrdItem({ account }: { account: AcctProduct }) {
  const [cardHeight, setCardHeight] = useState(0);
  const hasMeasured = useRef(false);

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/recommend/account/[id]',
          params: { id: account.acctPrdId },
        })
      }
      className="mb-4 rounded-3xl border border-gray-100 bg-white p-6"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
      onLayout={(event) => {
        if (!hasMeasured.current) {
          setCardHeight(event.nativeEvent.layout.height);
          hasMeasured.current = true;
        }
      }}
    >
      <View className="flex-row items-start gap-7">
        {/* Bank logo */}
        <View
          className="rounded-2xl border border-gray-50 bg-gray-50 p-3"
          style={{
            height: cardHeight > 0 ? cardHeight * 0.7 : 120,
            minHeight: 100,
          }}
        >
          {account.bank?.bankLogoUrl ? (
            <BankLogo url={account.bank.bankLogoUrl} size={80} />
          ) : (
            <View
              className="w-20 items-center justify-center rounded-lg bg-gray-200"
              style={{ height: cardHeight > 0 ? cardHeight * 0.7 - 24 : 80 }}
            >
              <Text className="text-xs text-gray-400">No Logo</Text>
            </View>
          )}
        </View>

        {/* Account product info */}
        <View className="flex-1 flex-col gap-3">
          <View>
            <Text className="text-base font-semibold text-gray-800">{account.bank?.bankNmEn}</Text>
            <Text
              className="text-lg font-bold text-gray-900"
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {account.acctPrdNm}
            </Text>
          </View>

          {/* Interest info */}
          <View className="flex-col gap-2">
            <View className="flex-row items-center gap-2">
              <View className="h-4 w-1 rounded-full bg-blue-500" />
              <Text className="text-sm font-bold text-gray-800">Maximum Rate</Text>
              <Text className="text-sm text-gray-600">{account.maxInterRate}</Text>
            </View>

            <View className="flex-row items-center gap-2">
              <View className="h-4 w-1 rounded-full bg-blue-500" />
              <Text className="text-sm font-bold text-gray-800">Base Rate</Text>
              <Text className="text-sm text-gray-600">{account.basisInterRate}</Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
