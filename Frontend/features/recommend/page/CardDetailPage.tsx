import { Image, Linking, Text, View } from 'react-native';

import type { CardPrdItemDetailProps } from '@/features/recommend/types/card/cardPrd.props';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import Section from '@/features/shared/components/layout/section/Section';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';

export default function CardDetailPage({
  cardPrdNm,
  cardPrdDscrpt,
  baselinePerformance,
  cardPrdImgUrl,
  createAvail,
  cardCreateUrl,
  maxBenefitLimit,
  benefit,
  cardIssuer,
}: CardPrdItemDetailProps) {
  const benefitNmList = benefit?.map((b) => b.benefitCtgNm);

  return (
    <DetailLayout
      buttonText="카드 발급 신청"
      onPress={() => {
        if (cardCreateUrl) {
          Linking.openURL(cardCreateUrl).catch((err) => console.error('링크 열기 실패:', err));
        }
      }}
    >
      <View className="gap-2">
        {/* 상단 카드 이미지 + 태그 + 이름 */}
        <View className="flex items-center justify-center gap-2 border-b-8 border-backGroundColor2 pb-4">
          {cardPrdImgUrl && (
            <Image
              source={cardPrdImgUrl}
              style={{
                width: 200,
                height: 200,
                resizeMode: 'contain',
                transform: [{ rotate: '-90deg' }],
              }}
            />
          )}

          {/* 혜택 카테고리 태그 */}
          <View className="mt-[-30] flex flex-row gap-2 ">
            {benefitNmList?.length
              ? benefitNmList.map((nm, idx) => (
                  <View key={idx} className="self-start">
                    <Tag text={nm} />
                  </View>
                ))
              : null}
          </View>

          <Text className="title-xl-bold">{cardPrdNm}</Text>
          <Text className="title-md-bold text-customGray1">{cardPrdDscrpt}</Text>
        </View>

        {/* 🎉 주요 혜택 */}
        <Section title="주요 혜택" leftIcon={'🎉'}>
          {benefit?.map((b) => (
            <Text key={b.benefitCtgId} className="ml-2 mt-1 text-customGray1 body-md-bold">
              - {b.benefitDscrpt} ({b.dscntRate}%)
            </Text>
          ))}
        </Section>

        {/* 🏦 카드 기본 정보 */}
        <Section title="카드 기본 정보" leftIcon={'🏦'}>
          <Text className="ml-2 mt-1 text-customGray1 body-md-bold">
            - 기준실적: {baselinePerformance} KRW
          </Text>
          <Text className="ml-2 text-customGray1 body-md-bold">
            - 발급 가능 여부: {createAvail ? '가능' : '불가'}
          </Text>
          <Text className="ml-2 text-customGray1 body-md-bold">
            - 최대 혜택 한도: {maxBenefitLimit} KRW
          </Text>
        </Section>

        {/* 🏦 발급사 */}
        <Section title="발급사" leftIcon={'🏦'}>
          {cardIssuer?.map((issuer, idx) => (
            <View key={idx} className="ml-2 mt-2 flex-row items-center gap-1">
              <Image
                source={cardIssuer[idx].cardIssuerLogoUrl}
                style={{ width: 20, height: 20, resizeMode: 'contain' }}
              />
              <Text className="body-md-bold">{issuer.cardIssuerNmEn}</Text>
            </View>
          ))}
        </Section>
      </View>
    </DetailLayout>
  );
}
