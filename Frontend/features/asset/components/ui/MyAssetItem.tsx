import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

type MyAccountItemProps = {
  image: ReactNode;
  title: string;
  amount: string;
  className?: string;
};

export default function MyAssetItem({ image, title, amount, className }: MyAccountItemProps) {
  return (
    <View className={`flex flex-row items-center justify-between px-1 ${className ?? ''}`}>
      <View className="flex flex-row items-center gap-4">
        <View>{image}</View>
        <Text
          className="max-w-[120px] text-black body-sm-bold"
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {title}
        </Text>
      </View>
      <View>
        <Text className="text-black body-sm-bold">{amount}</Text>
      </View>
    </View>
  );
}
