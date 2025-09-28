import React from "react";
import { View } from "react-native";

type DotProps = { filled?: boolean };

export const Dot = ({ filled = false }: DotProps) => {
  return (
    <View
     className={`w-4 h-4 rounded-full ${filled ? "bg-primaryBlue1" : "bg-customGray2"}`}
    >
    </View>
  );
};
