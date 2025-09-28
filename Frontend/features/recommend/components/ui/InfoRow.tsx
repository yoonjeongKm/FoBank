import { Text, View } from 'react-native';

interface InfoRowProps {
  label: string;
  value: string;
  withBorder?: boolean;
}

export default function InfoRow({ label, value, withBorder = true }: InfoRowProps) {
  return (
    <View
      className={`flex-row items-center justify-between py-3 ${
        withBorder ? 'border-b border-gray-100' : ''
      }`}
    >
      <Text className="text-sm text-gray-600">{label}</Text>
      <Text className="text-sm font-medium text-gray-900">{value}</Text>
    </View>
  );
}
