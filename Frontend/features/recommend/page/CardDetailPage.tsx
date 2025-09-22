import { ActivityIndicator, Image, Linking, Text, View } from 'react-native';
import React from 'react';

import { useCardPrdDetail } from '@/features/recommend/hooks/usePrdCardQuery';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import FoFoImage from '@/assets/png/FoFoQue.png';
import SectionTitle from '@/features/recommend/components/ui/SectionTitle';
import BenefitItem from '@/features/recommend/components/ui/BenefitItem';
import InfoRow from '@/features/recommend/components/ui/InfoRow';

interface CardDetailPageProps {
  cardUniqueNo: string;
}

export default function CardDetailPage({ cardUniqueNo }: CardDetailPageProps) {
  const { data, isLoading, isError } = useCardPrdDetail({ cardUniqueNo });

  if (isLoading) {
    return (
      <DetailLayout buttonText="로딩 중..." onPress={() => {}}>
        <ActivityIndicator size="large" color="#007AFF" />
      </DetailLayout>
    );
  }

  if (isError || !data) {
    return (
      <DetailLayout buttonText="다시 시도" onPress={() => {}}>
        <View className="flex-1 items-center justify-center">
          <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
          <Text className="title-md-medium mt-4 text-customGray1">No search results found</Text>
        </View>
      </DetailLayout>
    );
  }

  return (
    <DetailLayout
      buttonText="카드 발급 신청"
      onPress={() => {
        if (data.cardCreateUrl) {
          Linking.openURL(data.cardCreateUrl).catch((err) => console.error('링크 열기 실패:', err));
        }
      }}
    >
      <View className="gap-4">
        {/* 상단 카드 이미지 + 태그 + 이름 */}
        <View
          className="mx-2 mt-2 rounded-3xl border border-gray-100 bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.5,
            shadowRadius: 12,
            elevation: 2,
          }}
        >
          <View className="flex-row items-start gap-5">
            {/* 로고 이미지 */}
            <View
              className="rounded-2xl border border-gray-50 bg-gray-50 p-3"
              style={{ minHeight: 120 }}
            >
              {data.cardPrdImgUrl ? (
                <Image
                  source={{ uri: data.cardPrdImgUrl }}
                  style={{
                    width: 80,
                    height: 100,
                    resizeMode: 'contain',
                  }}
                />
              ) : (
                <View className="h-24 w-20 items-center justify-center rounded-lg bg-gray-200">
                  <Text className="text-xs text-gray-400">No Image</Text>
                </View>
              )}
            </View>

            {/* 카드 정보 */}
            <View className="flex-1 flex-col gap-3">
              {/* 카드명 */}
              <Text
                className="flex-1 text-lg font-bold leading-6 text-gray-900"
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {data.cardPrdNmEn}
              </Text>

              {/* 퍼포먼스 태그 */}
              <View className="flex-col gap-2">
                <SectionTitle title="Minimum Spend" />
                <View className="ml-3 rounded-lg bg-gray-100 px-3 py-2">
                  <Text className="text-sm font-medium text-gray-700">
                    {data.baselinePerformance === '0'
                      ? 'No minimum spend'
                      : `${Number(data.baselinePerformance).toLocaleString()} KRW`}
                  </Text>
                </View>
              </View>

              {/* 혜택 리스트 (미리보기) */}
              <View className="flex-col gap-2">
                <SectionTitle title="Benefits" />
                <View className="flex-col gap-2">
                  {data.benefit?.length ? (
                    data.benefit
                      .slice(0, 3)
                      .map((b, idx) => (
                        <BenefitItem key={idx} text={`${b.benefitCtgNmEn} (${b.dscntRate}%)`} />
                      ))
                  ) : (
                    <Text className="py-1 text-sm italic text-gray-400">No benefits available</Text>
                  )}
                  {data.benefit && data.benefit.length > 3 && (
                    <Text className="mt-1 text-xs font-medium text-blue-500">
                      +{data.benefit.length - 3} more benefits
                    </Text>
                  )}
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* 토스 스타일 정보 섹션 */}
        <View
          className="mx-2 rounded-2xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.5,
            shadowRadius: 12,
            elevation: 2,
          }}
        >
          {/* 카드 기본 정보 */}
          <View className="mb-6">
            <Text className="mb-4 text-lg font-bold text-gray-900">카드 기본 정보</Text>
            <InfoRow
              label="기준실적"
              value={`${Number(data.baselinePerformance).toLocaleString()} KRW`}
            />
            <InfoRow label="발급 가능 여부" value={data.createAvail ? '가능' : '불가'} />
            <InfoRow
              label="최대 혜택 한도"
              value={`${Number(data.maxBenefitLimit).toLocaleString()} KRW`}
              withBorder={false}
            />
          </View>

          {/* 발급사 정보 */}
          {data.cardIssuer && (
            <View className="mb-6">
              <Text className="mb-4 text-lg font-bold text-gray-900">발급사</Text>
              <View className="flex-row items-center gap-3 py-3">
                <Image
                  source={{ uri: data.cardIssuer.cardIssuerLogoUrl }}
                  style={{ width: 24, height: 24, resizeMode: 'contain' }}
                />
                <Text className="text-sm font-medium text-gray-700">
                  {data.cardIssuer.cardIssuerNmEn}
                </Text>
              </View>
            </View>
          )}

          {/* 주요 혜택 상세 */}
          <View>
            <Text className="mb-4 text-lg font-bold text-gray-900">주요 혜택</Text>
            <View className="space-y-2">
              {data.benefit?.map((b) => (
                <BenefitItem key={b.benefitCtgId} text={`${b.benefitCtgNmEn} (${b.dscntRate}%)`} />
              ))}
            </View>
          </View>
        </View>
      </View>
    </DetailLayout>
  );
}
