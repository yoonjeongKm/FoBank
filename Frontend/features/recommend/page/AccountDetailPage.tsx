import { AccountPrdItemDetailProps } from '@/features/recommend/types/account/accountPrd.props';
import { Image, Linking, ScrollView, Text, View } from 'react-native';
import { Button } from '@/features/shared/components/ui/button/Button';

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
    <View className={'flex-1 bg-white'}>
      <ScrollView>
        <View className=" flex gap-4 border-b-8 border-backGroundColor2">
          <View className={'px-8 pb-4 pt-4'}>
            <View>{bank.bankLogoUrl && <Image source={bank.bankLogoUrl} />}</View>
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
        <View className={'flex gap-2 border-b-8 border-backGroundColor2 px-8 py-4'}>
          <Text className="title-lg-bold">가입 대상</Text>
          <Text className="text-customGray1 body-sm-bold">{eligibilityCriteria}</Text>
        </View>
        <View className={'flex gap-2 px-8 py-4'}>
          <Text className="title-lg-bold">상품정보</Text>
          <Text className="text-customGray1 body-sm-bold">{acctPrdInterRateDscprt}</Text>
        </View>
      </ScrollView>
      <View className={' p-8'}>
        <Button
          variant="primary"
          onPress={() => {
            if (acctCreateUrl) {
              Linking.openURL(acctCreateUrl).catch((err) => console.error('링크 열기 실패:', err));
            }
          }}
          className="active:bg-primaryBlue2"
        >
          <Text className="text-white body-md-bold">계좌 신청</Text>
        </Button>
      </View>
    </View>
  );
}
