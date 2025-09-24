import type { ImageSourcePropType } from 'react-native';
import { Image, Text, View } from 'react-native';
import { SvgUri } from 'react-native-svg';

export type AccountRowProps = {
  bankLogoUrl?: string | ImageSourcePropType;
  acctNick: string;
  acctNo: string;
  logoSize?: number;
};

const getUri = (src?: string | ImageSourcePropType) => {
  if (!src) return undefined;
  if (typeof src === "string") return src;
  return (src as any)?.uri as string | undefined; // require(...)면 undefined
};

const isSvg = (uri?: string) =>
  !!uri && uri.split("?")[0].toLowerCase().endsWith(".svg");

export default function AccountRow({ bankLogoUrl, acctNick, acctNo, logoSize }: AccountRowProps) {
  const uri = getUri(bankLogoUrl);
  const isSvgUri = isSvg(uri);
  const imgSource =
    typeof bankLogoUrl === "string" ? { uri: bankLogoUrl } : bankLogoUrl;
  return (
    <View className="flex-row items-center">
      {/* 로고 */}
      {bankLogoUrl ? (
        isSvgUri && uri ? (
          <SvgUri uri={uri} width={logoSize} height={logoSize} />
        ) : (
          <Image
            source={imgSource as any}
            style={{ width: logoSize, height: logoSize }}
            resizeMode="contain"
          />
        )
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
