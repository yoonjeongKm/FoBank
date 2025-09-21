import React from 'react';
import { Text, View } from 'react-native';

import type { SectionProps } from '@/features/shared/components/layout/section/section.props';

export default function Section({
  title,
  children,
  leftIcon,
  rightIcon,
  className,
  titleStyleClassName,
  titleTextClassName,
  childrenClassName,
}: SectionProps) {
  return (
    <View className={`flex border-b-8 border-backGroundColor2 px-4 pb-4 ${className ?? ''}`}>
      {/* 헤더 영역 */}
      {title && (
        <View className={`flex-row items-center justify-between ${titleStyleClassName ?? ''}`}>
          <Text className={`title-xl-bold ${titleTextClassName ?? ''}`}>
            {leftIcon && `${leftIcon} `}
            {title}
          </Text>
          {rightIcon && <View>{rightIcon}</View>}
        </View>
      )}

      {/* 콘텐츠 영역 */}
      <View className={`mt-2 ${childrenClassName}`}>{children}</View>
    </View>
  );
}
