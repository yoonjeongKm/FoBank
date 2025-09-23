import React from "react";
import { View, Text } from "react-native";

type Props = {
  label: string;
  value: string;
};

export function PaymentDetailRow({ label, value }: Props) {
  return (
    <View className="flex-row justify-between py-4 px-6">
      <Text className="text-customGray1 body-xs-mediumd">{label}</Text>
      <Text className="text-customGray1 body-xs-mediumd">{value}</Text>
    </View>
  );
}