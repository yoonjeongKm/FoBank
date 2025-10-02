import { Entypo } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { categories } from '@/features/notice/constants/categories';

import type { TagProps } from './Tag.types';

const categorys = categories;

export function Tag({ text, cancel, onCancel }: TagProps) {
  return (
    <>
      {categorys
        .filter((c) => c.ctgNm === text)
        .map((c) => (
          <View
            key={c.ctgId ?? `category-${c.ctgNm}`}
            className={`flex-row items-center justify-center rounded-lg px-2 py-1 ${c.tagColor}`}
          >
            <Text className="text-white body-xs-medium">{c.ctgNm}</Text>
            {cancel && (
              <Pressable onPress={onCancel}>
                <Entypo name="cross" size={16} color="white" />
              </Pressable>
            )}
          </View>
        ))}
    </>
  );
}
