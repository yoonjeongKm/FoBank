import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';

import FoFoImage from '@/assets/png/FoFoQue.png';
import { colors } from '@/constants/colors';
import CategoriesSection from '@/features/recommend/components/layout/CategoriesSection';
import PrdCardItem from '@/features/recommend/components/PrdCardItem';
import { cardIssuers } from '@/features/recommend/constants/cardIssuers';
import { cardCategories } from '@/features/recommend/constants/cardPrdCategory';
import { useCardSearch } from '@/features/recommend/hooks/useCardSearch';
import { useCardPrdList } from '@/features/recommend/hooks/usePrdCardQuery';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';

const CATEGORIES = cardCategories;
const CARD_ISSUERS = cardIssuers;

function CardPage() {
  const { params, handleCategorySelect, handleIssuerSelect } = useCardSearch();
  const { data, isLoading, isError } = useCardPrdList(params);

  const [showFilters, setShowFilters] = useState(false);

  return (
    <View className="flex-1 bg-backGroundColor1">
      {/* 옵션 아이콘 */}
      <Pressable className="items-end px-4 py-2" onPress={() => setShowFilters((prev) => !prev)}>
        <Ionicons
          name={showFilters ? 'close-outline' : 'options-outline'}
          size={24}
          color={colors.primaryBlue1}
        />
      </Pressable>

      {/*  필터 섹션 */}
      {showFilters && (
        <View className="mx-2 mb-2 rounded-2xl border border-gray-200 bg-white">
          {/* Benefit Categories */}
          <CategoriesSection
            title="Benefit Categories"
            categories={CATEGORIES}
            selectedCategory={
              params.ctg ? CATEGORIES.find((cat) => cat.engName === params.ctg)?.id : undefined
            }
            onSelectCategory={(id) => {
              const category = CATEGORIES.find((cat) => cat.id === id);
              const isCurrentlySelected = params.ctg === category?.engName;
              handleCategorySelect(isCurrentlySelected ? undefined : category?.engName);
            }}
          />

          {/* Card Issuers */}
          <CategoriesSection
            title="Card Issuers"
            categories={CARD_ISSUERS}
            selectedCategory={
              params.cardIssuer
                ? CARD_ISSUERS.find((issuer) => issuer.engName === params.cardIssuer)?.id
                : undefined
            }
            onSelectCategory={(id) => {
              const issuer = CARD_ISSUERS.find((issuer) => issuer.id === id);
              const isCurrentlySelected = params.cardIssuer === issuer?.engName;
              handleIssuerSelect(isCurrentlySelected ? undefined : issuer?.engName);
            }}
          />
        </View>
      )}

      {/* 적용된 필터 태그 */}
      {(params.ctg || params.cardIssuer) && (
        <View className="mx-4 mb-3 rounded-xl bg-blue-50 p-3">
          <Text className="mb-2 text-sm font-semibold text-blue-800">Applied Filters:</Text>
          <View className="flex-row flex-wrap gap-2">
            {/* Category filter */}
            {params.ctg && (
              <View className="flex-row items-center rounded-lg bg-blue-500 px-2 py-1">
                <Text className="mr-2 text-xs font-medium text-white">{params.ctg}</Text>
                <Pressable onPress={() => handleCategorySelect(undefined)}>
                  <Ionicons name="close-circle" size={14} color="white" />
                </Pressable>
              </View>
            )}

            {/* Issuer filter */}
            {params.cardIssuer && (
              <View className="flex-row items-center rounded-lg bg-blue-500 px-2 py-1">
                <Text className="mr-2 text-xs font-medium text-white">{params.cardIssuer}</Text>
                <Pressable onPress={() => handleIssuerSelect(undefined)}>
                  <Ionicons name="close-circle" size={14} color="white" />
                </Pressable>
              </View>
            )}
          </View>
        </View>
      )}

      {/*  카드 리스트 / 에러 처리 */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <IsLoading />
        </View>
      ) : isError ? (
        <View className="flex-1 items-center justify-center">
          <IsError content="Failed to load card products. Please try again." />
        </View>
      ) : data && data.cardPrdList.length > 0 ? (
        <ScrollView className="bg-white">
          <View className="mt-4 gap-5 px-2 pb-5">
            {data.cardPrdList.map((card) => (
              <PrdCardItem key={card.cardUniqueNo} {...card} />
            ))}
          </View>
        </ScrollView>
      ) : (
        <View className="flex-1 items-center justify-center">
          <IsError content="No matching card products found." />
        </View>
      )}
    </View>
  );
}

export default CardPage;
