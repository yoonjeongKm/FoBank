import React, { useMemo, useState, useCallback } from "react";
import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Key } from "../ui/Key";

export type KeypadProps = {
  onNumberPress: (digit: string) => void;
  onBackspace?: () => void;
  onLongBackspace?: () => void;
  onShuffle?: (order: string[]) => void;
  disabled?: boolean;
  includeZeroInShuffle?: boolean; 
  className?: string;
};

const shuffle = (arr: string[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const Keypad: React.FC<KeypadProps> = ({
  onNumberPress,
  onBackspace,
  onLongBackspace,
  onShuffle,
  disabled,
  includeZeroInShuffle = false,
  className = "",
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // 레이아웃 파라미터
  const H_PADDING = 24;   // 바깥 좌우 패딩(원하면 0으로)
  const ROW_GAP = 12;     // 행 간격
  const COLS = 3;

  // 반응형 키 크기 (최대 135×60)
  const maxW = 135;
  const maxH = 60;
  const avail = width - H_PADDING * 2;
  const calcW = Math.floor(avail / COLS);
  const keyW = Math.min(maxW, calcW);
  const keyH = Math.min(maxH, Math.round(keyW * (60 / 135)));
    
  // 행 폭을 "키 3개 합"으로 고정 → 행을 가운데 배치
  const gridW = keyW * 3;

  const initialDigits = useMemo(() => ["1","2","3","4","5","6","7","8","9","0"], []);
  const [order, setOrder] = useState<string[]>(initialDigits);

  const reshuffle = useCallback(() => {
    const nine = order.slice(0, 9);
    const zero = order[9];
    const newOrder = includeZeroInShuffle ? shuffle(order) : [...shuffle(nine), zero];
    setOrder(newOrder);
    onShuffle?.(newOrder);
  }, [order, includeZeroInShuffle, onShuffle]);

  const rows: (("digit" | "backspace" | "shuffle") | string)[][] = [
    [order[0], order[1], order[2]],
    [order[3], order[4], order[5]],
    [order[6], order[7], order[8]],
    ["shuffle", order[9], "backspace"],
  ];

  const sizeClass = `w-[${keyW}px] h-[${keyH}px]`;

  return (
    <View
      className={`w-full bg-white pt-4 ${className}`}
      style={{
        paddingBottom: Math.max(16, insets.bottom + 8),
        paddingHorizontal: 0,
      }}
    >
      {/* 행들을 감싸는 고정폭 래퍼를 중앙에 둠 */}
      <View className="self-center" style={{ width: gridW }}>
        {rows.map((row, ri) => (
          <View
            key={`r-${ri}`}
            className="flex-row justify-between"
            style={{ marginBottom: ri === rows.length - 1 ? 0 : ROW_GAP }}
          >
            {row.map((cell, ci) => {
              if (cell === "backspace") {
                return (
                  <Key
                    key={`c-${ri}-${ci}`}
                    type="backspace"
                    onPress={onBackspace}
                    onLongPress={onLongBackspace}
                    disabled={disabled}
                    className={`${sizeClass} items-center justify-center`}
                  />
                );
              }
              if (cell === "shuffle") {
                return (
                  <Key
                    key={`c-${ri}-${ci}`}
                    type="shuffle"
                    onPress={reshuffle}
                    disabled={disabled}
                    className={`${sizeClass} items-center justify-center`}
                  />
                );
              }
              const digit = cell as string;
              return (
                <Key
                  key={`c-${ri}-${ci}`}
                  type="digit"
                  label={digit}
                  onPress={() => onNumberPress(digit)}
                  disabled={disabled}
                  className={`${sizeClass} items-center justify-center`}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};
