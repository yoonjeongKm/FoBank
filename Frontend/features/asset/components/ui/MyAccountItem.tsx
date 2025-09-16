import { View, Text } from 'react-native';
import { ReactNode } from 'react';

type MyAccountItemProps = {
  image: ReactNode;
  title: string;
  amount: string;
  className?: string;
};

export default function MyAccountItem({ image, title, amount, className }: MyAccountItemProps) {
  return (
    <View className={`flex flex-row items-center justify-between px-1 ${className ?? ''}`}>
      <View className={'flex flex-row items-center gap-4'}>
        <View>{image}</View>
        <Text className={'text-black body-sm-bold'}>{title}</Text>
      </View>
      <View>
        <Text className={'text-black body-sm-bold'}>{amount}</Text>
      </View>
    </View>
  );
}
