import React from 'react';
import { Image, Text, View } from 'react-native';

import FoFoImage from '@/assets/png/FoFoQue.png';
interface IsErrorProps {
  content?: string;
}
export default function IsError({ content }: IsErrorProps) {
  return (
    <View className="flex-1 items-center justify-center py-6">
      <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
      {content ? (
        <Text className="mt-4 text-customGray1">{content}</Text>
      ) : (
        <Text className="mt-4 text-customGray1">Failed to load information.</Text>
      )}
    </View>
  );
}
