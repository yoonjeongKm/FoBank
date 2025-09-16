import { AccountPrdItemDetailProps } from '@/features/recommend/types/account/accountPrd.props';
import { Image, Linking, Text, View } from 'react-native';
import Section from '@/features/shared/components/layout/section/Section';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';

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
    <DetailLayout
      buttonText="계좌 신청"
      onPress={() => {
        if (acctCreateUrl) {
          Linking.openURL(acctCreateUrl).catch((err) => console.error('링크 열기 실패:', err));
        }
      }}
    >
      {/* 🏦 계좌 기본 정보 */}
      <Section
        title="계좌 기본 정보"
        icon="🏦"
        className="flex gap-4 border-b-8 border-backGroundColor2"
      >
        <View className="gap-2 px-4 pb-4">
          {bank.bankLogoUrl && (
            <Image
              source={bank.bankLogoUrl}
              style={{ width: 40, height: 40, resizeMode: 'contain' }}
            />
          )}
          <Text className="title-xl-bold">{bank.bankNmEn}</Text>
          <Text className="title-lg-bold">{acctNm}</Text>
        </View>
      </Section>

      {/* 💰 금리 정보 */}
      <Section
        title="금리 정보"
        icon="💰"
        className="flex justify-between border-b-8 border-backGroundColor2 px-4 py-4"
      >
        <View className="flex flex-row justify-between px-4">
          <View>
            <Text className="text-customGray1 body-xs-bold">최고 금리</Text>
            <Text className="text-errorColor title-lg-bold">{maxInterRate}</Text>
          </View>
          <View>
            <Text className="text-customGray1 body-xs-bold">기본 금리(60개월 기준)</Text>
            <Text className="text-primaryBlue1 title-lg-bold">{basisInterRate}</Text>
          </View>
        </View>
      </Section>

      {/* 👥 가입 대상 */}
      <Section
        title="가입 대상"
        icon="👥"
        className="flex gap-2 border-b-8 border-backGroundColor2 px-8 py-4"
      >
        <Text className="text-customGray1 body-sm-bold">{eligibilityCriteria}</Text>
      </Section>

      {/* ℹ️ 상품정보 */}
      <Section title="상품정보" icon="ℹ️" className="flex gap-2 px-8 py-4">
        <Text className="text-customGray1 body-sm-bold">{acctPrdInterRateDscprt}</Text>
      </Section>
    </DetailLayout>
  );
}
