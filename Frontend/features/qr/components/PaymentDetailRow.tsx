import React from 'react';
import { Text, View } from 'react-native';

type Props = {
  label: string;
  value: string;
};

export function PaymentDetailRow({ label, value }: Props) {
  return (
    <View className="flex-row justify-between px-6 py-4">
      <Text className="body-xs-mediumd text-customGray1">{label}</Text>
      <Text className="body-xs-mediumd text-customGray1">{value}</Text>
    </View>
  );
}
