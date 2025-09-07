import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text } from 'react-native';

export default function HomeScreen() {
  return (
    <SafeAreaView>
      <View className="flex items-center justify-center">
        <Text className="bg-gray-500 text-5xl font-bold">초기 프로젝트 설정완료</Text>
      </View>
    </SafeAreaView>
  );
}
