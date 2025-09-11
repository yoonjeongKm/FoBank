import { router } from "expo-router";
import { Pressable, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CardSelectPage() {
  return (
    <SafeAreaView>
      <Text>카드 선택 화면</Text> 
      <Pressable onPress={()=>router.back()}>
        <Text>뒤로 가기</Text>
      </Pressable>
    </SafeAreaView>
  );
}