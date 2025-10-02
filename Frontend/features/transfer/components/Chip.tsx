import React from 'react';
import type { ImageSourcePropType, Insets } from 'react-native';
import { Image, Pressable, Text } from 'react-native';
import { SvgUri } from 'react-native-svg';

export type ChipProps = {
  logo?: string | ImageSourcePropType;
  label: string;
  backNum?: string;
  bankCode?: string;
  onPress?: () => void; // 없어도 OK (모양 동일)
  disabled?: boolean; // 강제 비활성 (모양 동일)
  className?: string;
  textClassName?: string;
  hitSlop?: number | Insets;
  logoSize?: number;
};

function getUri(src?: string | ImageSourcePropType) {
  if (!src) return undefined;
  if (typeof src === 'string') return src;
  // require(...) 같은 로컬 이미지는 그냥 Image에 넣으면 됨
  const any = src as any;
  return any?.uri as string | undefined;
}

function isSvgUri(uri?: string) {
  if (!uri) return false;
  const clean = uri.split('?')[0].toLowerCase();
  return clean.endsWith('.svg'); // ✅ .svg 판별
}

export default function Chip({
  logo,
  label,
  backNum,
  onPress,
  disabled,
  className = '',
  textClassName = 'body-xxs-medium',
  hitSlop = 6,
  logoSize = 16,
}: ChipProps) {
  // 인터랙션 가능 여부만 판단 (모양은 항상 동일)
  const isInteractive = !!onPress && !disabled;
  const uri = getUri(logo);
  const svg = isSvgUri(uri);
  const imgSource = typeof logo === 'string' ? { uri: logo } : logo;

  return (
    <Pressable
      onPress={isInteractive ? onPress : undefined}
      disabled={!isInteractive}
      hitSlop={isInteractive ? hitSlop : undefined}
      accessibilityRole={isInteractive ? 'button' : undefined}
      accessibilityLabel={label}
      accessibilityState={isInteractive ? undefined : { disabled: true }}
      className={`flex-1 flex-row items-center justify-center gap-2 rounded-md border border-grayBackground px-3 py-1
                  ${isInteractive ? 'active:opacity-70' : ''} ${className}`}
      android_ripple={isInteractive ? { color: '#00000014', borderless: false } : undefined}
    >
      {/* 로고 (원격 URL만) */}
      {logo ? (
        svg && uri ? (
          <SvgUri uri={uri} width={logoSize} height={logoSize} />
        ) : (
          <Image
            source={imgSource as any}
            style={{ width: logoSize, height: logoSize }}
            resizeMode="contain"
          />
        )
      ) : null}
      {/* 라벨 + 뒷번호(회색) */}
      <Text numberOfLines={1} ellipsizeMode="tail" className={`${textClassName} shrink`}>
        <Text className={backNum ? 'text-black' : 'text-grayText'}>{label}</Text>
        {backNum ? <Text className="text-grayText">({backNum})</Text> : null}
      </Text>
    </Pressable>
  );
}
