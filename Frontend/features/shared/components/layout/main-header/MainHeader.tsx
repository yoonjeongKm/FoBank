import { MainHeaderProps } from '@/features/shared/components/layout/main-header/mainHeader.props';
import { Pressable, View } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

export default function MainHeader({ mainTitle, className, onPress }: MainHeaderProps) {
  return (
    <View className={`flex-row items-center justify-between px-4 py-2 ${className ?? ''}`}>
      <View>{mainTitle}</View>
      <Pressable onPress={onPress}>
        <Ionicons name={'person-circle-outline'} size={40} color={'black'}></Ionicons>
      </Pressable>
    </View>
  );
}
