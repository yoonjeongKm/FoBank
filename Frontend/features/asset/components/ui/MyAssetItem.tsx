import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

type MyAccountItemProps = {
  image: ReactNode;
  title: string | ReactNode;
  amount?: string | ReactNode; // ✅ 옵셔널
  className?: string;
};

export default function MyAssetItem({ image, title, amount, className }: MyAccountItemProps) {
  return (
    <View className={`flex flex-row items-center px-1 ${className ?? ''}`}>
      {/* 아이콘: 항상 세로 가운데 */}
      <View className="items-center justify-center">{image}</View>

      {/* title + amount: 세로 정렬 */}
      <View className="ml-4 flex-1 flex-col justify-center">
        <Text className="text-black body-sm-bold" numberOfLines={1} ellipsizeMode="tail">
          {title}
        </Text>

        {amount && (
          <Text
            className="mt-1 text-gray-700 body-sm-medium"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {amount}
          </Text>
        )}
      </View>
    </View>
  );
}
