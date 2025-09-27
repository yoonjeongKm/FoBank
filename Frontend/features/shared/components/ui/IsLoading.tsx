import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

export default function IsLoading() {
  return (
    <View>
      <View className="flex-1 items-center justify-center py-6">
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
      <Text className="mt-4 text-customGray1">Loading...</Text>
    </View>
  );
}
