import { SafeAreaView } from 'react-native-safe-area-context';
import {View, Text, Pressable} from 'react-native';

export default function HomeScreen() {
  return (
    <SafeAreaView>
      <View className="flex items-center justify-center gap-10">
        <Text className="display-xxl-bold">초기 프로젝트 설정완료</Text>
        <Pressable className={"bg-primaryColor1 active:bg-primaryColor2 px-10 py-2 rounded-lg"} onPress={() => console.log('pressed')}>
          <Text className={"text-3xl font-bold text-white"}>버튼</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
