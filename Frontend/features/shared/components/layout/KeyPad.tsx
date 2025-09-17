import React, { useMemo, useState, useCallback } from "react";
import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Key } from "../ui/Key";

export type KeypadProps = {
  onNumberPress: (digit: string) => void;
  onBackspace?: () => void;
  onShuffle?: (order: string[]) => void;
  disabled?: boolean;
  includeZeroInShuffle?: boolean;  // false면 0은 항상 하단 중앙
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
  className = "",
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // ===== 레이아웃 파라미터 =====
  const H_PADDING = 0;   // 좌우 바깥 패딩 (붙여서 만들기 위해 0)
  const ROW_GAP = 0;     // 행 간격 0 => 딱 붙도록
  const COL_GAP = 0;     // 열 간격 0 => 딱 붙도록
  const COLS = 3;

  // 반응형 키 크기 (원하면 최대치 캡 걸어도 됨)
  const avail = width - H_PADDING * 2;
  const keyW = Math.floor((avail - COL_GAP * (COLS - 1)) / COLS);
  const keyH = Math.round(keyW * (60 / 135)); // 너비 기준 비율 유지 (원하면 고정값으로 바꿔도 O)

  // 행 컨테이너 폭 = 키 3개 + 열간격 2개
  const rowWidth = keyW * 3 + COL_GAP * 2;

  // 초기 순서
  const [order, setOrder] = useState<string[]>(DIGITS_0_9);

  const reshuffle = useCallback(() => {
    setOrder(() => {
      const next = includeZeroInShuffle
        ? fyShuffle(DIGITS_0_9)
        : [...fyShuffle(DIGITS_1_9), "0"]; // 0은 고정으로 마지막(하단 중앙) 배치
      onShuffle?.(next);
      return next;
    });
  }, [includeZeroInShuffle, onShuffle]);

  const rows: (("digit" | "backspace" | "shuffle") | string)[][] = useMemo(() => {
    if (!includeZeroInShuffle) {
      // 0 고정 모드: 앞의 9개를 3x3, 마지막 행 중앙은 항상 "0"
      const nine = order.slice(0, 9);
      return [
        [nine[0], nine[1], nine[2]],
        [nine[3], nine[4], nine[5]],
        [nine[6], nine[7], nine[8]],
        ["shuffle", "0", "backspace"],
      ];
    }
    // 0 포함 셔플 모드: order 그대로
    return [
      [order[0], order[1], order[2]],
      [order[3], order[4], order[5]],
      [order[6], order[7], order[8]],
      ["shuffle", order[9], "backspace"],
    ];
  }, [order, includeZeroInShuffle]);

  const keyBoxStyle = { width: keyW, height: keyH };

  return (
    <View
      className={`w-full bg-white ${className}`}
      style={{
        paddingTop: 10,      
        paddingBottom: 10, 
        paddingHorizontal: H_PADDING,
      }}
    >
      {/* 고정폭 래퍼 중앙 배치 */}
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

              if (cell === "backspace") {
                return (
                  <View key={`c-${ri}-${ci}`} style={[keyBoxStyle, { marginRight: mr }]}>
                    <Key
                      type="backspace"
                      onPress={onBackspace}
                      disabled={disabled}
                      className="w-full h-full items-center justify-center "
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
