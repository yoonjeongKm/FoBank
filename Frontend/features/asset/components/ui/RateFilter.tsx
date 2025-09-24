import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import RangeSlider from 'rn-range-slider';

const LABELS = ['0%', '1%', '2%', '3%', '4%'];

export default function RateFilter({ onChange }: { onChange: (range: [number, number]) => void }) {
  const [low, setLow] = useState(0);
  const [high, setHigh] = useState(4); // max 값과 일치하도록 수정

  // onChange 콜백을 useCallback으로 메모이제이션하여 무한 호출 방지
  const handleValueChange = useCallback(
    (l: number, h: number) => {
      setLow(l);
      setHigh(h);
      // 디바운싱을 위해 setTimeout 사용
      setTimeout(() => {
        onChange([l, h]);
      }, 100);
    },
    [onChange],
  );

  return (
    <View className="p-4">
      <Text className="mb-2 text-base font-semibold text-gray-800">Interest Rate Range</Text>

      {/* Range Slider */}
      <RangeSlider
        min={0}
        max={4} // 0 ~ 5 → 총 6칸
        step={1}
        low={low}
        high={high}
        onValueChanged={handleValueChange}
        renderThumb={() => <View className="h-5 w-5 rounded-full bg-orange-400" />}
        renderRail={() => <View className="h-2 flex-1 rounded bg-gray-200" />}
        renderRailSelected={() => <View className="h-2 flex-1 rounded bg-orange-400" />}
      />

      {/* 라벨 */}
      <View className="mt-2 flex-row justify-between">
        {LABELS.map((label, idx) => (
          <Text key={idx} className="text-xs text-gray-600">
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}
