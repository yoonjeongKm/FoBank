import { Entypo, MaterialIcons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { Image, Pressable, Text, View } from 'react-native';
import { SvgUri } from 'react-native-svg';

import { colors } from '@/constants/colors';
import { Keypad } from '@/features/shared/components/layout/KeyPad';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import BlurButton from '@/features/shared/components/ui/button/BlurButton';

import { formatAccount } from '../constants/commonfunction';
import type { AccountInputModalProps } from '../constants/typestorage';

export default function AccountInputModal({
  visible,
  onClose,
  bank,
  onConfirm,
  onChangeBank,
  snapPoints = ['75%'],
  initialValue = '',
}: AccountInputModalProps) {
  const [raw, setRaw] = useState(initialValue.replace(/\D/g, ''));
  const MAX_LEN = 20;

  // 모달 표시 시 초기값 동기화 (열릴 때마다 반영)
  useEffect(() => {
    setRaw(initialValue.replace(/\D/g, ''));
  }, [visible, initialValue]);

  const clearAccountRaw = useCallback(() => setRaw(''), []);
  const hasInput = raw.length > 0;

  const display = useMemo(() => (hasInput ? formatAccount(raw) : ''), [raw, hasInput]);

  // 숫자만 누적하는 안전한 입력 처리 (가드 제거, 숫자만 유지)
  const onNumberPress = useCallback((digit: string) => {
    setRaw((prev) => {
      const next = (prev + String(digit)).replace(/\D/g, '');
      if (next.length > MAX_LEN) return prev;
      return next;
    });
  }, []);

  const onBackspace = useCallback(() => {
    setRaw((prev) => (prev.length <= 1 ? '' : prev.slice(0, -1)));
  }, []);

  const handleConfirm = useCallback(() => {
    if (!hasInput) return;
    onConfirm({ bank, accountNo: raw });
  }, [hasInput, onConfirm, bank, raw]);

  const logoUrl = typeof bank.logo === 'string' ? bank.logo : undefined;
  const isSvg = !!logoUrl && /\.svg(\?.*)?$/i.test(logoUrl); // ✅ svg 여부
  const imgSource =
    typeof bank.logo === 'string'
      ? { uri: bank.logo }
      : (bank.logo as ImageSourcePropType | undefined);

  return (
    <ModalBottom
      isVisible={visible}
      onClose={onClose}
      title=""
      snapPoints={snapPoints}
      showBackdrop
    >
      {/* 버튼 오버레이 높이만큼 패딩을 주고, 오버레이 포지셔닝을 위해 relative */}
      <View className="relative flex px-1 pb-[140px]">
        {/* 상단: 은행 표시/변경 */}
        <Pressable
          onPress={onChangeBank}
          className="mb-4 flex-row items-center"
          accessibilityRole={onChangeBank ? 'button' : undefined}
        >
          {logoUrl ? (
            isSvg ? (
              <SvgUri uri={logoUrl} width={24} height={24} />
            ) : (
              <Image source={imgSource!} style={{ width: 24, height: 24 }} resizeMode="contain" />
            )
          ) : (
            <View style={{ width: 24, height: 24 }} />
          )}
          <Text className="ml-3 body-md-bold">{bank.name}</Text>
          <Entypo name="chevron-down" size={18} color="#666" style={{ marginLeft: 6 }} />
        </Pressable>

        {/* 입력 디스플레이 */}
        <View className="mb-6 w-full rounded-2xl bg-grayBackground px-4 py-4">
          {hasInput ? (
            <View className="w-full flex-row items-center justify-between gap-2">
              <Text className="text-neutral-900 title-lg-bold" numberOfLines={1}>
                {display}
              </Text>
              <Pressable onPress={clearAccountRaw} accessibilityRole="button" hitSlop={8}>
                <MaterialIcons name="cancel" size={22} color={colors.customGray1} />
              </Pressable>
            </View>
          ) : (
            <Text className="text-grayText title-lg-regular">Enter recipient account number</Text>
          )}
        </View>

        {/* 숫자 키패드 */}
        <View className="pt-2">
          <Keypad
            onNumberPress={onNumberPress}
            onBackspace={onBackspace}
            showShuffle={false}
            autoShuffle={false}
            includeZeroInShuffle={false}
            disabled={false}
            className="px-6 pb-6"
          />
        </View>

        {/* 하단 고정 Blur 버튼 (오버레이) */}
        <BlurButton onPress={handleConfirm} disabled={!hasInput}>
          <Text className="text-white body-md-bold">Confirm</Text>
        </BlurButton>
      </View>
    </ModalBottom>
  );
}
