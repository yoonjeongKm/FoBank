import { Text, View } from 'react-native';

import { useCardMonthNavigation } from '../hooks/useCardMonthNavigation';
interface MyCardDetailPageProps {
  id: string;
}
export default function MyCardDetailPage({ id }: MyCardDetailPageProps) {
  const { selectedMonth } = useCardMonthNavigation();

  return (
    <View className="flex-1 items-center justify-center">
      <Text className="title-xl-bold">{id}</Text>
    </View>
  );
}
