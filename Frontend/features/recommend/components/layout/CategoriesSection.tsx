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
        'rounded-xl border px-4 py-2',
        selectedCategory === c.id ? 'border-blue-500 bg-blue-500' : 'border-gray-200 bg-gray-50',
      )}
      style={{
        shadowColor: selectedCategory === c.id ? '#3b82f6' : '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: selectedCategory === c.id ? 0.3 : 0.05,
        shadowRadius: 2,
        elevation: selectedCategory === c.id ? 2 : 1,
      }}
    >
      <Text
        className={clsx(
          'text-sm font-medium',
          selectedCategory === c.id ? 'text-white' : 'text-gray-700',
        )}
      >
        {c.engName}
      </Text>
    </Pressable>
  );

  return (
    <View
      className="mx-2 mb-2 mt-2 rounded-2xl bg-white p-4"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 1,
      }}
    >
      {/* 헤더 */}
      <View className="mb-3 flex-row items-center justify-between">
        <Text className="text-lg font-bold text-gray-900">{title}</Text>

        <Pressable
          onPress={() => setExpanded((prev) => !prev)}
          className="flex-row items-center rounded-lg bg-gray-50 px-3 py-2 active:opacity-70"
        >
          <Text className="mr-1 text-sm font-medium text-blue-600">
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
