import { AccountPrdItemDetailProps } from '@/features/recommend/types/account/accountPrd.props';
import { Image, Linking, ScrollView, Text, View, StyleSheet } from 'react-native';
import { Button } from '@/features/shared/components/ui/button/Button';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import BlurButton from '@/features/shared/components/ui/button/BlurButton';

export default function AccountDetailPage({
  acctCreateUrl,
  bank,
  acctNm,
  basisInterRate,
  maxInterRate,
  acctPrdInterRateDscprt,
  eligibilityCriteria,
}: AccountPrdItemDetailProps) {
  return (
    <View className="flex-1 bg-white">
      <ScrollView
        contentContainerStyle={{
          paddingBottom: 80,
        }}
      >
        <View className="flex gap-4 border-b-8 border-backGroundColor2">
          <View className="px-8 pb-4 pt-4">
            {bank.bankLogoUrl && (
              <Image
                source={bank.bankLogoUrl}
                style={{ width: 40, height: 40, resizeMode: 'contain' }}
              />
            )}
            <Text className="title-xl-bold">{bank.bankNmEn}</Text>
            <Text className="title-lg-bold">{acctNm}</Text>
          </View>
          <View className="flex flex-row justify-between px-8 pb-4">
            <View>
              <Text className="text body-xs-bold">최고 금리</Text>
              <Text className="text-errorColor title-lg-bold">{maxInterRate}</Text>
            </View>
            <View>
              <Text className="text body-xs-bold">기본 금리(60개월 기준)</Text>
              <Text className="text-primaryBlue1 title-lg-bold">{basisInterRate}</Text>
            </View>
          </View>
        </View>

        <View className="flex gap-2 border-b-8 border-backGroundColor2 px-8 py-4">
          <Text className="title-lg-bold">가입 대상</Text>
          <Text className="text-customGray1 body-sm-bold">{eligibilityCriteria}</Text>
        </View>

        <View className="flex gap-2 px-8 py-4">
          <Text className="title-lg-bold">상품정보</Text>
          <Text className="text-customGray1 body-sm-bold">{acctPrdInterRateDscprt}</Text>
        </View>
      </ScrollView>
      {/* 고정 하단 Blur 영역 */}
      <BlurButton
        onPress={() => {
          if (acctCreateUrl) {
            Linking.openURL(acctCreateUrl).catch((err) => console.error('링크 열기 실패:', err));
          }
        }}
      >
        <Text className="text-white body-md-bold">계좌 신청</Text>
      </BlurButton>
    </View>
  );
}
