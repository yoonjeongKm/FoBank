import React, { useMemo, useState, useCallback, useEffect } from "react";
import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Key } from "../ui/Key";

export type KeypadProps = {
  onNumberPress: (digit: string) => void;
  onBackspace?: () => void;
  onShuffle?: (order: string[]) => void;
  disabled?: boolean;
  includeZeroInShuffle?: boolean;  // false면 0은 항상 하단 중앙
  /** 🔽 추가: 셔플 버튼 표시 여부 (기본 true) */
  showShuffle?: boolean;
  /** 🔽 추가: 마운트 시 1회 자동 셔플 (showShuffle=false에서도 사용 가능) */
  autoShuffle?: boolean;
  className?: string;
};

const fyShuffle = (arr: string[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const DIGITS_1_9 = ["1","2","3","4","5","6","7","8","9"];
const DIGITS_0_9 = [...DIGITS_1_9, "0"];

export const Keypad: React.FC<KeypadProps> = ({
  onNumberPress,
  onBackspace,
  onShuffle,
  disabled,
  includeZeroInShuffle = false,
  showShuffle = true,
  autoShuffle = false,
  className = "",
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // ===== 레이아웃 파라미터 =====
  const H_PADDING = 0;
  const ROW_GAP = 0;
  const COL_GAP = 0;
  const COLS = 3;

  const avail = width - H_PADDING * 2;
  const keyW = Math.floor((avail - COL_GAP * (COLS - 1)) / COLS);
  const keyH = Math.round(keyW * (60 / 135));
  const rowWidth = keyW * 3 + COL_GAP * 2;

  const [order, setOrder] = useState<string[]>(DIGITS_0_9);

  const reshuffle = useCallback(() => {
    setOrder(() => {
      const next = includeZeroInShuffle
        ? fyShuffle(DIGITS_0_9)
        : [...fyShuffle(DIGITS_1_9), "0"];
      onShuffle?.(next);
      return next;
    });
  }, [includeZeroInShuffle, onShuffle]);

  // 🔽 마운트 시 1회 자동 셔플 옵션
  useEffect(() => {
    if (autoShuffle) reshuffle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoShuffle]);

  type Cell = "digit" | "backspace" | "shuffle" | "spacer" | string;

  const rows: Cell[][] = useMemo(() => {
    if (!includeZeroInShuffle) {
      const nine = order.slice(0, 9);
      return [
        [nine[0], nine[1], nine[2]],
        [nine[3], nine[4], nine[5]],
        [nine[6], nine[7], nine[8]],
        [showShuffle ? "shuffle" : "spacer", "0", "backspace"], // 🔽 숨길 때 spacer로 자리 유지
      ];
    }
    return [
      [order[0], order[1], order[2]],
      [order[3], order[4], order[5]],
      [order[6], order[7], order[8]],
      [showShuffle ? "shuffle" : "spacer", order[9], "backspace"],
    ];
  }, [order, includeZeroInShuffle, showShuffle]);

  const keyBoxStyle = { width: keyW, height: keyH };

  return (
    <View
      className={`w-full bg-white ${className}`}
      style={{
        paddingTop: 10,
        paddingBottom: Math.max(10, insets.bottom * 0), // 필요시 세이프에어리아 반영
        paddingHorizontal: H_PADDING,
      }}
    >
      <View className="self-center" style={{ width: rowWidth }}>
        {rows.map((row, ri) => (
          <View
            key={`r-${ri}`}
            className="flex-row"
            style={{
              marginBottom: ri === rows.length - 1 ? 0 : ROW_GAP,
              justifyContent: "flex-start",
            }}
          >
            {row.map((cell, ci) => {
              const isLast = ci === row.length - 1;
              const mr = isLast ? 0 : COL_GAP;

              if (cell === "spacer") {
                return <View key={`c-${ri}-${ci}`} style={[keyBoxStyle, { marginRight: mr }]} />;
              }

              if (cell === "backspace") {
                return (
                  <View key={`c-${ri}-${ci}`} style={[keyBoxStyle, { marginRight: mr }]}>
                    <Key
                      type="backspace"
                      onPress={onBackspace}
                      disabled={disabled}
                      className="w-full h-full items-center justify-center"
                    />
                  </View>
                );
              }

              if (cell === "shuffle") {
                return (
                  <View key={`c-${ri}-${ci}`} style={[keyBoxStyle, { marginRight: mr }]}>
                    <Key
                      type="shuffle"
                      onPress={reshuffle}
                      disabled={disabled}
                      className="w-full h-full items-center justify-center"
                    />
                  </View>
                );
              }

              const digit = cell as string;
              return (
                <View key={`c-${ri}-${ci}`} style={[keyBoxStyle, { marginRight: mr }]}>
                  <Key
                    type="digit"
                    label={digit}
                    onPress={() => onNumberPress(digit)}
                    disabled={disabled}
                    className="w-full h-full items-center justify-center"
                  />
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};
