import React from "react";
import { View } from "react-native";
import { Dot } from "../ui/Dot";

type CodeDotsProps = {
  length?: number;   
  value: string;     
};

export const CodeDots = ({ length = 6, value="" }: CodeDotsProps) => {
  return (
    <View className="flex-row justify-center gap-x-2">
      {Array.from({ length }).map((_, i) => (
        <Dot key={i} filled={i < value.length} />
      ))}
    </View>
  );
};
