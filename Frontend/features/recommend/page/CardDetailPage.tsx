import React from 'react';
import { ActivityIndicator, Dimensions, Image, Linking, Text, View } from 'react-native';

import FoFoImage from '@/assets/png/FoFoQue.png';
import BenefitItem from '@/features/recommend/components/ui/BenefitItem';
import InfoRow from '@/features/recommend/components/ui/InfoRow';
import { useCardPrdDetail } from '@/features/recommend/hooks/usePrdCardQuery';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';

interface CardDetailPageProps {
  cardUniqueNo: string;
}

export default function CardDetailPage({ cardUniqueNo }: CardDetailPageProps) {
  const { data, isLoading, isError } = useCardPrdDetail({ cardUniqueNo });
  const { width } = Dimensions.get('screen');

  if (isLoading) {
    return (
      <DetailLayout buttonText="Loading..." onPress={() => {}}>
        <ActivityIndicator size="large" color="#007AFF" />
      </DetailLayout>
    );
  }

  if (isError || !data) {
    return (
      <DetailLayout buttonText="Retry" onPress={() => {}}>
        <View className="flex-1 items-center justify-center">
          <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
          <Text className="title-md-medium mt-4 text-customGray1">No search results found</Text>
        </View>
      </DetailLayout>
    );
  }

  return (
    <DetailLayout
      buttonText="Apply for Card"
      onPress={() => {
        if (data.cardCreateUrl) {
          Linking.openURL(data.cardCreateUrl).catch((err) =>
            console.error('Failed to open link:', err),
          );
        }
      }}
    >
      <View className="gap-4">
        {/* Top card image + tag + name */}
        <View
          className="mx-2 mt-4 rounded-3xl border border-gray-100 bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.5,
            shadowRadius: 12,
            elevation: 1,
          }}
        >
          <View className="flex items-center gap-5">
            {/* Logo image */}
            <View
              className="rounded-2xl border border-gray-50 bg-gray-50 p-3"
              style={{ minHeight: 120 }}
            >
              {data.cardPrdImgUrl ? (
                <Image
                  source={{ uri: data.cardPrdImgUrl }}
                  style={{
                    width: width * 0.8,
                    height: width * 0.8 * 0.66,
                    resizeMode: 'contain',
                    alignSelf: 'center',
                  }}
                />
              ) : (
                <View className="h-24 w-20 items-center justify-center rounded-lg bg-gray-200">
                  <Text className="text-xs text-gray-400">No Image</Text>
                </View>
              )}
            </View>

            {/* Card info */}
            <View className="flex-1 flex-col gap-3">
              {/* Card name */}
              <Text
                className="flex-1 leading-6 text-gray-900 title-xl-bold"
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {data.cardPrdNmEn}
              </Text>
            </View>
          </View>
        </View>

        {/* Info section (Toss style) */}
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
          {/* Card basic info */}
          <View className="mb-6">
            <Text className="mb-4 text-lg font-bold text-gray-900">Basic Information</Text>
            <InfoRow
              label="Minimum Spend Requirement"
              value={`${Number(data.baselinePerformance).toLocaleString()} KRW`}
            />
            <InfoRow label="Availability" value={data.createAvail ? 'Available' : 'Unavailable'} />
            <InfoRow
              label="Maximum Benefit Limit"
              value={`${Number(data.maxBenefitLimit).toLocaleString()} KRW`}
              withBorder={false}
            />
          </View>

          {/* Issuer info */}
          {data.cardIssuer && (
            <View className="mb-6">
              <Text className="mb-4 text-lg font-bold text-gray-900">Issuer</Text>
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

          {/* Main benefits */}
          <View>
            <Text className="mb-4 text-lg font-bold text-gray-900">Main Benefits</Text>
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
