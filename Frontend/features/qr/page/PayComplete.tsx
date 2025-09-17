import { Text, View } from "react-native";
import { CheckCircle } from "../components/CheckCircle";
import { PaymentDetailRow } from "../components/PaymentDetailRow";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/features/shared/components/ui/button/Button";
import { router } from "expo-router";
import DetailLayout from "@/features/shared/components/layout/DetailLayout";


export default function PayComplete(){
     return (
    <SafeAreaView edges={['bottom']} className="flex-1">
        <DetailLayout buttonText="Confirm" onPress={() => router.replace('/')}>
        
            <View className="px-6 pt-24">
                <View className="flex-row items-center justify-between"> 
                <View className="pt-2"> 
                    <Text className="title-xl-bold">Payment Successful</Text>
                    <Text className="display-xxl-bold">7000KRW</Text> 
                </View>
                <CheckCircle/> 
                </View>
            </View>
            <View className="pt-40">
            <PaymentDetailRow label="Amount" value="7000원" />
            <PaymentDetailRow label="Method" value="신한카드" />
            <PaymentDetailRow label="Payment Date/Time" value="2025.09.05 15:31:24" />
            <PaymentDetailRow label="Merchant" value="멀티캠퍼스" />
            <PaymentDetailRow label="Auth Code" value="50475314" />
            </View> 
    {/* 
            <View className="mt-auto px-6 pb-20">
                <Button onPress={()=> {router.replace('/')}} size="sm"  className="w-full h-14 rounded-2xl items-center justify-center">
                    <Text className="body-md-bold text-white my-2">Confirm</Text>
                </Button>
            </View> */}
        </DetailLayout>
    </SafeAreaView>
  );
}
