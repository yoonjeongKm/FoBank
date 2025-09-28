import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/colors';

export default function QrMainPage() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 items-center justify-center">
      <Text className="mb-4 text-xl font-bold">QR화면</Text>

      <Pressable
        className="mt-4 rounded-xl px-4 py-3"
        style={{ backgroundColor: colors.primaryBlue1 }}
        onPress={() => router.push('/payment/QrScannerPage')}
      >
        <Text className="font-bold text-white">스캔 시작</Text>
      </Pressable>

      <Pressable
        className="mt-4 rounded-xl px-4 py-3"
        style={{ backgroundColor: colors.primaryBlue1 }}
        onPress={() => router.push('/payment/VerificationPage')}
      >
        <Text className="font-bold text-white">인증 버튼</Text>
      </Pressable>

      <Pressable
        className="mt-4 rounded-xl px-4 py-3"
        style={{ backgroundColor: colors.primaryBlue1 }}
        onPress={() => router.push('/payment/CardSelectPage')}
      >
        <Text className="font-bold text-white">카드 선택</Text>
      </Pressable>

      <Pressable
        className="mt-4 rounded-xl px-4 py-3"
        style={{ backgroundColor: colors.primaryBlue1 }}
        onPress={() => router.push('/payment/PayCompletePage')}
      >
        <Text className="font-bold text-white">결제 완료</Text>
      </Pressable>


       <Pressable
        className="mt-4 rounded-xl px-4 py-3"
        style={{ backgroundColor: colors.primaryBlue1 }}
        onPress={() => router.push('/transfer/TransferPage')}
      >
        <Text className="font-bold text-white">송금화면</Text>
      </Pressable>
    </SafeAreaView>
  );
}
