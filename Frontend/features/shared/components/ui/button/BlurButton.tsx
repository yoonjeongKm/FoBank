import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Button } from '@/features/shared/components/ui/button/Button';

type BlurButtonProps = {
  children: ReactNode;
  onPress: () => void;
  disabled?: boolean;
};

export default function BlurButton({ children, onPress, disabled }: BlurButtonProps) {
  return (
    <View className="absolute bottom-0 left-0 right-0 h-[120px]">
      <BlurView
        intensity={Platform.OS === 'ios' ? 2 : 30} // iOS는 낮게
        tint="light"
        style={StyleSheet.absoluteFillObject}
      />
      <LinearGradient
        colors={[
          'rgba(255,255,255,1.0)',
          'rgba(255,255,255,0.9)',
          'rgba(255,255,255,0.8)',
          'rgba(255,255,255,0.7)',
          'rgba(255,255,255,0.6)',
          'rgba(255,255,255,0.5)',
          'rgba(255,255,255,0.4)',
          'rgba(255,255,255,0.3)',
          'rgba(255,255,255,0.2)',
          'rgba(255,255,255,0.1)',
          'rgba(255,255,255,0.0)',
        ]}
        locations={[0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]}
        start={{ x: 0, y: 1 }}
        end={{ x: 0, y: 0 }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 160,
        }}
      />

      <View className="absolute inset-x-0 bottom-4 px-8">
        <Button variant="primary" onPress={onPress}  disabled={disabled} className="active:bg-primaryBlue2">
          {children}
        </Button>
      </View>
    </View>
  );
}
