import { Text, View } from 'react-native';

interface BenefitItemProps {
  text: string;
}

export default function BenefitItem({ text }: BenefitItemProps) {
  return (
    <View className="flex-row items-start gap-2">
      <View className="mt-2 h-1.5 w-1.5 rounded-full bg-blue-400" />
      <Text className="flex-1 text-sm text-gray-600" numberOfLines={2} ellipsizeMode="tail">
        {text}
      </Text>
    </View>
  );
}
