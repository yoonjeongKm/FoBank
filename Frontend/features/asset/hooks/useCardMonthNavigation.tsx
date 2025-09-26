import { FontAwesome5 } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

interface UseCardHeaderNavigationProps {
  onPressMenu?: () => void;
}

export function useCardHeaderNavigation({ onPressMenu }: UseCardHeaderNavigationProps) {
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

  useEffect(() => {
    navigation.setOptions({
      headerTitleAlign: 'center',
      // 헤더 타이틀 부분 세팅
      headerTitle: () => (
        <View className="flex-row items-center justify-center gap-2">
          <Pressable onPress={goToPreviousMonth} hitSlop={10}>
            <FontAwesome5 name="caret-left" size={18} />
          </Pressable>
          <Text className="title-lg-bold">
            {selectedMonth.format('MMMM')} {/* 예: January */}
          </Text>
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

      headerRight: () => (
        <Pressable onPress={onPressMenu}>
          <FontAwesome5 name="ellipsis-h" size={24} />
        </Pressable>
      ),
    });
  }, [selectedMonth, onPressMenu, navigation, goToNextMonth, today]);

  return { selectedMonth, setSelectedMonth };
}
