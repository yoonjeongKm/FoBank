import { Image, Linking, Text, View } from 'react-native';

import type { AccountPrdItemDetailProps } from '@/features/recommend/types/account/accountPrd.props';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import Section from '@/features/shared/components/layout/section/Section';
import { useAccountPrdDetail } from '@/features/recommend/hooks/usePrdAccountQuery';
import BankLogo from '@/features/asset/components/ui/BankLogo';

export default function AccountDetailPage({ acctPrdId }: AccountPrdItemDetailProps) {
  const { data, isLoading, isError } = useAccountPrdDetail(acctPrdId);

  return (
    <DetailLayout
      buttonText="계좌 신청"
      onPress={() => {
        if (data?.acctCreateUrl) {
          Linking.openURL(data?.acctCreateUrl).catch((err) =>
            console.error('링크 열기 실패:', err),
          );
        }
      }}
    >
      {/*  계좌 기본 정보 */}
      <Section title="계좌 기본 정보" className="flex gap-4 border-b-8 border-backGroundColor2">
        <View className="gap-2 px-4 pb-4">
          <BankLogo url={data?.bank.bankLogoUrl} size={100} />
          <Text className="title-xl-bold">{data?.bank.bankNmEn}</Text>
          <Text className="title-lg-bold">{data?.acctNm}</Text>
        </View>
      </Section>

      {/*  금리 정보 */}
      <Section
        title="금리 정보"
        className="flex justify-between border-b-8 border-backGroundColor2 px-4 py-4"
      >
        <View className="flex flex-row justify-between px-4">
          <View>
            <Text className="text-customGray1 body-xs-bold">최고 금리</Text>
            <Text className="text-errorColor title-lg-bold">{data?.maxInterRate}</Text>
          </View>
          <View>
            <Text className="text-customGray1 body-xs-bold">기본 금리(60개월 기준)</Text>
            <Text className="text-primaryBlue1 title-lg-bold">{data?.basisInterRate}</Text>
          </View>
        </View>
      </Section>

      {/*  가입 대상 */}
      <Section
        title="가입 대상"
        className="flex gap-2 border-b-8 border-backGroundColor2 px-8 py-4"
      >
        <Text className="text-customGray1 body-sm-bold">{data?.eligibilityCriteria}</Text>
      </Section>

      {/* ℹ 상품정보 */}
      <Section title="상품정보" className="flex gap-2 px-8 py-4">
        <Text className="text-customGray1 body-sm-bold">{data?.acctPrdInterRateDscrpt}</Text>
      </Section>
    </DetailLayout>
  );
}
