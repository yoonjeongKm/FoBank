import { ReactNode } from 'react';
import { View, Text } from 'react-native';

type SectionProps = {
  title: string;
  icon?: string; // 이모지 전용
  children: React.ReactNode;
  className?: string;
};

export default function Section({ title, children, icon, className }: SectionProps) {
  return (
    <View className={`border-b-8 border-backGroundColor2 p-4 ${className ?? ''}`}>
      <Text className="title-xl-bold">
        {icon} {title}
      </Text>
      <View className="mt-2">{children}</View>
    </View>
  );
}
