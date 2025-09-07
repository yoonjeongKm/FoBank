import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text } from 'react-native';

export default function HomeScreen() {
  return (
    <SafeAreaView>
      <View className="flex items-center justify-center">
        <Text className="bg-gray-500 text-5xl font-bold">Hello world!</Text>
      </View>
    </SafeAreaView>
  );
}
