import { SafeAreaView } from "react-native-safe-area-context";
import { Pressable, Text } from "react-native";
import { useRouter } from "expo-router";
import { colors } from "@/constants/colors";
// import { PinDisplay } from "@/features/shared/components/layout/PinDisplay";



export default function QRScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 items-center justify-center">
      <Text className="text-xl font-bold mb-4">QR화면</Text>

      <Pressable
        className={`px-4 py-3 rounded-xl mt-4 bg-primaryBlue1`}
        onPress={() => router.push("/payment/QrScanner")}
      >
        <Text className="text-white font-bold">스캔 시작</Text>
      </Pressable>

      <Pressable
        className={`px-4 py-3 rounded-xl mt-4 bg-primaryBlue1`}
        onPress={() => router.push("/payment/CardSelectPage")}
      >
        <Text className="text-white font-bold">카드 선택</Text>
      </Pressable>

      <Pressable
        className={`px-4 py-3 rounded-xl mt-4 bg-primaryBlue1`}
        onPress={() => router.push("/payment/VerificationScreen")}
      >
        <Text className="text-white font-bold">인증 화면</Text>
      </Pressable>



    </SafeAreaView>
  );
}