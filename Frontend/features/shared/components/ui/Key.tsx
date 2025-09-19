import React from "react";
import { Insets, Pressable, Text, View } from "react-native";

export type KeyType = "digit" | "backspace" | "shuffle" | "spacer";

type KeyProps = {
  type?: KeyType;
  label?: string;           // type==="digit"일 때 표시 숫자
  onPress?: () => void;
  disabled?: boolean;
  className?: string;
  hitSlop?: number | Insets;
};

export const Key: React.FC<KeyProps> = ({
  type = "digit",
  label,
  onPress,
  disabled,
  className = "",
  hitSlop = 8,
}) => {
  // 1) spacer는 완전 비활성·비노출(접근성) View로 처리
  if (type === "spacer") {
    return (
      <View
        pointerEvents="none"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        className={`items-center justify-center ${className}`}
      />
    );
  }

  // 2) 표시할 심볼
  const content =
    type === "digit" ? (
      <Text className="display-xxl-medium">{label ?? ""}</Text>
    ) : type === "backspace" ? (
      <Text className="display-xxl-medium">←</Text>
    ) : (
      <Text className="display-xxl-medium">↻</Text>
    );

  // 3) 접근성 라벨
  const a11yLabel =
    type === "digit" ? `Digit ${label ?? ""}` : type === "backspace" ? "Backspace" : "Shuffle";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      className={`items-center justify-center ${disabled ? "opacity-40" : ""} ${className}`}
    >
      {content}
    </Pressable>
  );
};
