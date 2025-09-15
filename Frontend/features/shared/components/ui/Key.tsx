import React from "react";
import { Insets, Pressable, Text } from "react-native";

export type KeyType = "digit" | "backspace" | "shuffle";

type KeyProps = {
  type?: KeyType;
  label?: string;           // type==="digit"일 때 표시 숫자
  onPress?: () => void;
  onLongPress?: () => void; // backspace 길게(전체 삭제 등)
  disabled?: boolean;
  className?: string;
  hitSlop?: number | Insets;
};

export const Key: React.FC<KeyProps> = ({
  type = "digit",
  label,
  onPress,
  onLongPress,
  disabled,
  className = "",
  hitSlop = 8,
}) => {
  const symbols: Record<KeyType, React.ReactNode> = {
    digit: <Text className="display-xxl-medium">{label}</Text>,
    backspace: <Text className="display-xxl-medium">←</Text>,
    shuffle: <Text className="display-xxl-medium">↻</Text>,
  };

  const a11y =
    type === "digit" ? `Digit ${label}` : type === "backspace" ? "Backspace" : "Shuffle";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      hitSlop={hitSlop}
      className={`items-center justify-center ${className}`} 
    >
      {symbols[type]}
    </Pressable>
  );
};
