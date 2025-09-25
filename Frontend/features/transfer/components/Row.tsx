import { Text, View } from "react-native";

export function Row({ label, value }: { label: string; value: string; isLast?: boolean }) {
  return (
    <View className={`flex-row items-center justify-between py-4`}>
      <Text className="text-grayText body-sm-medium">{label}</Text>
      <Text className="max-w-[200px] body-sm-bold" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
