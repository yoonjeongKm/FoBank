import React from "react";
import { View, Text } from "react-native";
import { CodeDots } from "./CodeDots";

type PinDisplayProps = {
  /** 상단 제목 (예: '간편인증비밀번호 확인') */
  title: string;
  /** 현재 입력값(외부에서 제어) */
  value: string;
  /** PIN 자리 수 (기본 6) */
  length?: number;
  /** 바깥쪽 여백/정렬 커스터마이즈 */
  className?: string;
  /** 제목 텍스트 커스터마이즈 */
  titleClassName?: string;
};

export const PinDisplay = ({
  title,
  value,
  length = 6,
  className = "",
  titleClassName = "",
}: PinDisplayProps) => {
  return (
    <View className={`items-center ${className}`}>
      <Text className={`title-lg-bold text-black text-center ${titleClassName}`}>
        {title}
      </Text>

      <View className="mt-6">
        <CodeDots value={value} length={length} />
      </View>
    </View>
  );
};