import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import RangeSlider from 'rn-range-slider';

const LABELS = ['0%', '1%', '2%', '3%', '4%'];

interface RateFilterProps {
  onChange: (range: [number, number]) => void;
  defaultRange?: [number, number];
  currentRange?: [number, number];
}

export default function RateFilter({
  onChange,
  defaultRange = [0, 4],
  currentRange,
}: RateFilterProps) {
  const [low, setLow] = useState(defaultRange[0]);
  const [high, setHigh] = useState(defaultRange[1]);

  // 🔄 외부 값이 바뀔 때만 state 동기화
  useEffect(() => {
    if (currentRange && (currentRange[0] !== low || currentRange[1] !== high)) {
      setLow(currentRange[0]);
      setHigh(currentRange[1]);
    }
  }, [currentRange, low, high]);

  const handleValueChange = useCallback(
    (l: number, h: number) => {
      setLow(l);
      setHigh(h);
      onChange([l, h]);
    },
    [onChange],
  );

  return (
    <View className="p-4">
      <Text className="mb-2 text-base font-semibold text-gray-800">Interest Rate Range</Text>

      <RangeSlider
        min={0}
        max={4}
        step={1}
        low={low}
        high={high}
        onValueChanged={handleValueChange}
        renderThumb={() => <View className="h-5 w-5 rounded-full bg-orange-400" />}
        renderRail={() => <View className="h-2 flex-1 rounded bg-gray-200" />}
        renderRailSelected={() => <View className="h-2 flex-1 rounded bg-orange-400" />}
      />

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
