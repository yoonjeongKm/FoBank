import React from 'react';
import type { ImageSourcePropType, Insets } from 'react-native';
import { Image, Pressable, Text, View } from 'react-native';
import { SvgUri } from 'react-native-svg';

export type BankTileProps = {
  /** 은행 로고 (URL 문자열 또는 require(...) 둘 다 가능) */
  logo?: string | ImageSourcePropType;
  /** 은행 이름 */
  name: string;
  bankCode: string;
  /** 옵션: 누를 수 있게 만들기 */
  onPress?: () => void;
  disabled?: boolean;

  /** 스타일 옵션 */
  className?: string; // 타일 컨테이너 클래스
  textClassName?: string; // 라벨 텍스트 클래스
  logoSize?: number; // 로고 크기 (기본 28)
  tileHeight?: number; // 타일 높이 (기본 96)
  hitSlop?: number | Insets; // 터치 여유
  selected?: boolean; // 선택 표시(테두리 하이라이트)
};

function isSvgUrl(v: unknown): v is string {
  return typeof v === 'string' && v.toLowerCase().endsWith('.svg');
}

export default function BankTile({
  logo,
  name,
  onPress,
  disabled,
  className = '',
  textClassName = 'body-xxs-medium',
  logoSize = 28,
  tileHeight = 96,
  hitSlop = 6,
  selected = false,
}: BankTileProps) {
  const isInteractive = !!onPress && !disabled;
  const imgSource =
    typeof logo === 'string' ? { uri: logo } : (logo as ImageSourcePropType | undefined);

  return (
    <Pressable
      onPress={isInteractive ? onPress : undefined}
      disabled={!isInteractive}
      hitSlop={isInteractive ? hitSlop : undefined}
      accessibilityRole={isInteractive ? 'button' : undefined}
      accessibilityLabel={name}
      accessibilityState={isInteractive ? undefined : { disabled: true }}
      android_ripple={isInteractive ? { color: '#00000014', borderless: false } : undefined}
      className={[
        'items-center justify-center rounded-xl bg-neutral-100',
        selected ? 'border-2 border-neutral-300' : 'border border-transparent',
        isInteractive ? 'active:opacity-80' : '',
        className,
      ].join(' ')}
      style={{ height: tileHeight }}
    >
      {/* 로고 */}
      {logo ? (
        isSvgUrl(logo) ? (
          <SvgUri uri={logo} width={logoSize} height={logoSize} />
        ) : (
          <Image
            source={imgSource!}
            style={{ width: logoSize, height: logoSize }}
            resizeMode="contain"
          />
        )
      ) : (
        <View style={{ width: logoSize, height: logoSize }} />
      )}

      {/* 은행명 */}
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        className={`mt-2  text-center body-md-bold ${textClassName}`}
      >
        {name}
      </Text>
    </Pressable>
  );
}
