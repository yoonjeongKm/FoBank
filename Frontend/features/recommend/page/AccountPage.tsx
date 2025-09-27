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
const DEFAULT_RATE = '0,4'; // ✅ 기본 전체 범위 값

export default function AccountPrdListPage() {
  const [params, setParams] = useState<GetAccountPrdListRequest>({
    bankCode: '',
    rate: DEFAULT_RATE,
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

  return (
    <View className="flex-1 bg-white">
      {/* 필터 버튼 */}
      <Pressable className="items-end px-4 py-2" onPress={() => setShowFilters((prev) => !prev)}>
        <Ionicons
          name={showFilters ? 'close-outline' : 'options-outline'}
          size={24}
          color={colors.primaryBlue1}
        />
      </Pressable>

      {/* 필터 섹션 */}
      {showFilters && (
        <View className="mx-2 mb-2 rounded-2xl border border-gray-200 bg-white">
          <RateFilter
            onChange={handleRateChange}
            defaultRange={[0, 4]}
            currentRange={params?.rate?.split(',').map(Number) as [number, number]}
          />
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

      {/* 리스트 / 상태 표시 */}
      <ScrollView className="bg-white">
        {/* 적용된 필터 태그 */}
        {(params.bankCode || (params.rate && params.rate !== DEFAULT_RATE)) && (
          <View className="mx-4 mb-3 rounded-xl bg-blue-50 p-3">
            <Text className="mb-2 text-sm font-semibold text-blue-800">Applied Filters:</Text>
            <View className="flex-row flex-wrap gap-2">
              {/* Bank filter */}
              {params.bankCode && (
                <View className="flex-row items-center rounded-lg bg-blue-500 px-2 py-1">
                  <Text className="mr-2 text-xs font-medium text-white">
                    {
                      CATEGORIES.find(
                        (cat) => cat.id.toString().padStart(3, '0') === params.bankCode,
                      )?.engName
                    }
                  </Text>
                  <Pressable
                    onPress={() =>
                      setParams((prev) => ({
                        ...prev,
                        bankCode: '',
                        page: 1,
                      }))
                    }
                  >
                    <Ionicons name="close-circle" size={14} color="white" />
                  </Pressable>
                </View>
              )}

              {/* Rate filter */}
              {params.rate && params.rate !== DEFAULT_RATE && (
                <View className="flex-row items-center rounded-lg bg-blue-500 px-2 py-1">
                  <Text className="mr-2 text-xs font-medium text-white">
                    Interest: {params.rate.split(',').join(' ~ ')}%
                  </Text>
                  <Pressable
                    onPress={() =>
                      setParams((prev) => ({
                        ...prev,
                        rate: DEFAULT_RATE, // ✅ 전체 범위로 초기화
                        page: 1,
                      }))
                    }
                  >
                    <Ionicons name="close-circle" size={14} color="white" />
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        )}

        {/* 결과 영역 */}
        <View className="mt-4 gap-5 px-2 pb-5">
          {/* 로딩 */}
          {isLoading && (
            <View className="flex-1 items-center justify-center">
              <IsLoading />
            </View>
          )}

          {/* 에러 */}
          {!isLoading && isError && (
            <View className="flex-1 items-center justify-center">
              <IsError content="Failed to load account products. Please try again." />
            </View>
          )}

          {/* 결과 없음 */}
          {!isLoading && !isError && (prdList?.length ?? 0) === 0 && (
            <View className="flex-1 items-center justify-center">
              <IsError content="No matching account products found." />
            </View>
          )}

          {/* 정상 결과 */}
          {!isLoading &&
            !isError &&
            (prdList?.length ?? 0) > 0 &&
            prdList?.map((account: AcctProduct) => (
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
