import clsx from 'clsx';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

type Category = {
  id: number;
  engName: string;
};

interface CategoriesSectionProps {
  title: string;
  categories: Category[];
  selectedCategory?: number;
  onSelectCategory: (id: number) => void;
}

export default function CategoriesSection({
  title,
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoriesSectionProps) {
  const [expanded, setExpanded] = useState(false);

  /** 공통 버튼 렌더러 */
  const renderCategoryButton = (c: Category) => (
    <Pressable
      key={c.id}
      onPress={() => onSelectCategory(c.id)}
      className={clsx(
        'rounded-full border px-4 py-2',
        selectedCategory === c.id
          ? 'border-primaryBlue1 bg-primaryBlue1'
          : 'border-gray-300 bg-white',
      )}
    >
      <Text
        className={clsx(
          'title-md-medium',
          selectedCategory === c.id ? 'text-white' : 'text-gray-600',
        )}
      >
        {c.engName}
      </Text>
    </Pressable>
  );

  return (
    <View className="px-4 py-2">
      {/* 헤더 */}
      <View className="mb-1 flex-row items-center justify-between">
        <Text className="text-gray-900 title-lg-bold">{title}</Text>

        <Pressable
          onPress={() => setExpanded((prev) => !prev)}
          className="flex-row items-center rounded-md px-2 py-1 active:opacity-70"
        >
          <Text className="mr-1 text-primaryBlue1 body-sm-medium">
            {expanded ? 'Collapse' : 'Expand'}
          </Text>
          {expanded ? (
            <ChevronUp size={18} color="#007AFF" />
          ) : (
            <ChevronDown size={18} color="#007AFF" />
          )}
        </Pressable>
      </View>

      {/* 리스트 */}
      {expanded ? (
        <View className="flex-row flex-wrap gap-2">{categories.map(renderCategoryButton)}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 16 }}
        >
          <View className="flex-row items-center gap-2">
            {categories.map(renderCategoryButton)}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
