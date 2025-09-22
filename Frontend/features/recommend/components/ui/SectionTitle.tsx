import { Text, View } from 'react-native';

interface SectionTitleProps {
  title: string;
}

export default function SectionTitle({ title }: SectionTitleProps) {
  return (
    <View className="flex-row items-center gap-2">
      <View className="h-4 w-1 rounded-full bg-blue-500" />
      <Text className="text-sm font-bold text-gray-800">{title}</Text>
    </View>
  );
}
