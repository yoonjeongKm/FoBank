import { TagProps } from './Tag.types';
import { View, Text, Pressable } from 'react-native';
import { Entypo } from '@expo/vector-icons';
import React from 'react';

export function Tag({ text, cancel, onCancel }: TagProps) {
  return (
    <View className="flex-row items-center self-start rounded-xl bg-primaryBlue1 px-2 py-1">
      <Text className="mr-1 text-white body-sm-bold">{text}</Text>
      {cancel && (
        <Pressable onPress={onCancel}>
          <Entypo name="cross" size={16} color="white" />
        </Pressable>
      )}
    </View>
  );
}
