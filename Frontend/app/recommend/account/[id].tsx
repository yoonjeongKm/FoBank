import { useLocalSearchParams } from 'expo-router';
import { View, Text } from 'react-native';

export default function CardDetailPage() {
  const { id } = useLocalSearchParams();

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="title-lg-bold">Account Detail</Text>
      <Text className="body-md-regular">선택한 계좌 ID: {id}</Text>
    </View>
  );
}
