import React from "react";
import { View } from "react-native";
import { Check } from "lucide-react-native";

export function CheckCircle() {
  return (
    <View className="w-20 h-20 rounded-full bg-primaryBlue1 items-center justify-center">
      <Check size={40} color="white" strokeWidth={3} />
    </View>
  );
}