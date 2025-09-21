import React, { useState, useCallback } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PinDisplay } from '@/features/shared/components/layout/PinDisplay';
import { Keypad } from '../components/layout/KeyPad';
import { router, Href } from 'expo-router';

interface VerificationScreenProps {
  onSuccessRoute: Href;
}

export default function VerificationScreen({ onSuccessRoute }: VerificationScreenProps) {
  const [pin, setPin] = useState('');
  const PIN = '111111';
  const LENGTH = 6;

  const onNumberPress = useCallback(
    (d: string) => {
      setPin((prev) => {
        if (prev.length >= LENGTH) return prev;
        const next = prev + d;

        if (next.length === LENGTH) {
          if (next === PIN) {
            router.push(onSuccessRoute);
          } else {
            return '';
          }
        }

        return next;
      });
    },
    [onSuccessRoute],
  );

  const onBackspace = useCallback(() => {
    setPin((p) => p.slice(0, -1));
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      {/* 상단 문구 + 점 표시 */}
      <View className="-translate-y-30 flex-1 items-center justify-center">
        <PinDisplay title="Enter the Password" value={pin} />
      </View>

      {/* 하단 키패드 */}
      <Keypad
        onNumberPress={onNumberPress}
        onBackspace={onBackspace}
        disabled={pin.length >= LENGTH}
        className="shadow-[0px_-4px_16px_rgba(0,0,0,0.06)]"
      />
    </SafeAreaView>
  );
}
