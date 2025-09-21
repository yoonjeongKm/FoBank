import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import type { MainHeaderProps } from '@/features/shared/components/layout/main-header/mainHeader.props';

export default function MainHeader({ mainTitle, className, onPress, icon }: MainHeaderProps) {
  return (
    <View className={`flex-row items-center justify-between px-4 py-2 ${className ?? ''}`}>
      <View>{mainTitle}</View>
      <View className={'flex-row items-center gap-2'}>
        <Pressable onPress={onPress}>
          <Ionicons name={'person-circle-outline'} size={24} color={'black'}></Ionicons>
        </Pressable>
        {icon}
      </View>
    </View>
  );
}
