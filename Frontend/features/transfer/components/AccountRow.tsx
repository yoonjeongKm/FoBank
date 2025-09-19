import type { ImageSourcePropType } from 'react-native';
import { Image, Text, View } from 'react-native';

export type AccountRowProps = {
  bankLogoUrl?: string | ImageSourcePropType;
  acctNick: string;
  acctNo: string;
  logoSize?: number;
};

export default function AccountRow({ bankLogoUrl, acctNick, acctNo, logoSize }: AccountRowProps) {
  const imgSource = typeof bankLogoUrl === 'string' ? { uri: bankLogoUrl } : bankLogoUrl;

  return (
    <View className="flex-row items-center">
      {/* 로고 */}
      {imgSource ? (
        <Image
          source={imgSource}
          style={{ width: logoSize, height: logoSize }}
          resizeMode="contain"
        />
      ) : (
        // 로고가 없을 때 자리 유지용(선택)
        <View style={{ width: logoSize, height: logoSize }} />
      )}

      {/* 텍스트 영역 */}
      <View className="ml-3">
        <Text numberOfLines={1} className="body-sm-bold">
          {acctNick}
        </Text>
        <Text numberOfLines={1} className="mt-1 text-grayText body-xxs-medium">
          {acctNo}
        </Text>
      </View>
    </View>
  );
}
