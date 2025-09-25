// eslint-disable-next-line import/no-named-as-default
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
        'rounded-xl border px-2 py-1',
        selectedCategory === c.id ? 'border-blue-500 bg-blue-500' : 'border-gray-200 bg-gray-50',
      )}
    >
      <Text
        className={clsx(
          'body-xxs-bold',
          selectedCategory === c.id ? 'text-white' : 'text-gray-700',
        )}
      >
        {c.engName}
      </Text>
    </Pressable>
  );

  return (
    <View className="mx-2 mb-1 mt-1 rounded-2xl bg-white p-2">
      {/* 헤더 */}
      <View className="mb-1 flex-row items-center justify-between">
        <Text className="text-gray-900 body-sm-bold">{title}</Text>

        <Pressable
          onPress={() => setExpanded((prev) => !prev)}
          className="flex-row items-center rounded-lg px-2 py-1 active:opacity-70"
        >
          <Text className="mr-1 text-blue-600 body-xs-medium">
            {expanded ? 'Collapse' : 'Expand'}
          </Text>
          {expanded ? (
            <ChevronUp size={16} color="#2563eb" />
          ) : (
            <ChevronDown size={16} color="#2563eb" />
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
