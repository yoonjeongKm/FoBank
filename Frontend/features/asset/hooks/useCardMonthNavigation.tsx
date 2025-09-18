import { FontAwesome5 } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export function useCardMonthNavigation() {
  const navigation = useNavigation();
  const [selectedMonth, setSelectedMonth] = useState(dayjs());
  const today = dayjs();

  const goToPreviousMonth = () => {
    setSelectedMonth((prev) => prev.subtract(1, 'month'));
  };

  const goToNextMonth = () => {
    const isSameMonth =
      selectedMonth.year() === today.year() && selectedMonth.month() === today.month();

    if (!isSameMonth) {
      setSelectedMonth((prev) => prev.add(1, 'month'));
    }
  };

  // 헤더 옵션 제어
  useEffect(() => {
    navigation.setOptions({
      headerTitleAlign: 'center', // ✅ 중앙 고정
      headerTitle: () => (
        <View className="flex-row items-center justify-center gap-2">
          <Pressable onPress={goToPreviousMonth} hitSlop={10}>
            <FontAwesome5 name="caret-left" size={18} />
          </Pressable>

          <Text className="title-lg-bold">{selectedMonth.month() + 1}월</Text>

          <Pressable
            onPress={goToNextMonth}
            hitSlop={10}
            disabled={
              selectedMonth.year() === today.year() && selectedMonth.month() === today.month()
            }
          >
            <FontAwesome5
              name="caret-right"
              size={18}
              color={
                selectedMonth.year() === today.year() && selectedMonth.month() === today.month()
                  ? 'gray'
                  : 'black'
              }
            />
          </Pressable>
        </View>
      ),
    });
  }, [selectedMonth]);

  return { selectedMonth, setSelectedMonth };
}
