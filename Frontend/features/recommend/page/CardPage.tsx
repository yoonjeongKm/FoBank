import React from 'react';
import { ActivityIndicator, Image, ScrollView, Text, View } from 'react-native';

import CategoriesSection from '@/features/recommend/components/layout/CategoriesSection';
import PrdCardItem from '@/features/recommend/components/PrdCardItem';
import { cardIssuers } from '@/features/recommend/constants/cardIssuers';
import { cardCategories } from '@/features/recommend/constants/cardPrdCategory';
import { useCardSearch } from '@/features/recommend/hooks/useCardSearch';
import { useCardPrdList } from '@/features/recommend/hooks/usePrdCardQuery';
import FoFoImage from '@/assets/png/FoFoQue.png';

const CATEGORIES = cardCategories;
const CARD_ISSUERS = cardIssuers;

function CardPage() {
  const { params, handleCategorySelect, handleIssuerSelect } = useCardSearch();

  // 디버깅을 위한 로그
  console.log('CardPage params:', params);

  const { data, isLoading, isError } = useCardPrdList(params);

  return (
    <View className=" flex-1 bg-backGroundColor1">
      {/* 카드 카테고리 선택 */}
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

      {/* 카드 발급사 선택 */}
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

      {/* 카드 리스트 */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : isError ? (
        <View className="flex-1 items-center justify-center">
          <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
          <Text className="title-md-medium mt-4 text-customGray1">No search results found</Text>
        </View>
      ) : data && data.cardPrdList.length > 0 ? (
        <ScrollView className=" bg-white">
          <View className="mt-4 gap-5 px-4 pb-5">
            {data.cardPrdList.map((card) => (
              <PrdCardItem key={card.cardUniqueNo} {...card} />
            ))}
          </View>
        </ScrollView>
      ) : (
        <View className="flex-1 items-center justify-center">
          <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
          <Text className="title-md-medium mt-4 text-customGray1">No search results found</Text>
        </View>
      )}
    </View>
  );
}

export default CardPage;
