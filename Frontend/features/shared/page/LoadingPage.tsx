import { Text, View } from 'react-native';
import { LoadingPageProps } from '@/features/shared/type/loading-interface';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoadingPage({ content, components }: LoadingPageProps) {
  return (
    <SafeAreaView className="flex-1 bg-white px-2 py-6">
      {/* 상단 텍스트 영역 */}
      <View className="items-start p-4">
        <Text className="title-xl-bold">{content}</Text>
      </View>

      {/* 중앙 컴포넌트 영역 */}
      <View className="flex-1 items-center justify-center">{components}</View>
    </SafeAreaView>
  );
}
