// features/transfer/components/RecipientMemoModal.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Entypo } from '@expo/vector-icons';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';

type Props = {
  visible: boolean;
  title?: string;
  initialValue?: string;
  maxLength?: number; // 기본 10
  onClose: () => void;
  onDone: (value: string) => void;
};

export default function RecipientMemoModal({
  visible,
  title = '받는 계좌에 표시',
  initialValue = '',
  maxLength = 10,
  onClose,
  onDone,
}: Props) {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<TextInput>(null);

  //모달이 열릴 때마다 초기값 동기화 (외부에서 값이 바뀌었을 수도 있으니)
  useEffect(() => {
    if (visible) setValue(initialValue);
  }, [visible, initialValue]);

  
   

  const count = useMemo(() => value.length, [value]);
  const canDone = count > 0;
  const headerRight = (
  <Pressable
    onPress={() => canDone && onDone(value)}
    disabled={!canDone}
    className={canDone ? '' : 'opacity-40'}
    accessibilityRole="button"
    accessibilityState={{ disabled: !canDone }}
  >
    <Text className="body-md-bold text-neutral-900">Done</Text>
  </Pressable>
);
  return (
    <ModalBottom
      isVisible={visible}
      onClose={onClose}
      title={title}
      showBackdrop
      rightHeaderChild={headerRight}
    >
      {/* 입력 박스 */}
<View className="rounded-2xl border border-neutral-200 bg-white px-4">
  <View className="flex-row items-center h-11"> 
    <TextInput
      ref={inputRef}
      value={value}
      onChangeText={(t) => setValue(t.slice(0, maxLength))}
      placeholder="Display name (max 10)"
      maxLength={maxLength}
      className="flex-1 body-md "
      autoFocus
      // 안드로이드에서 세로 중앙 정렬
      {...(Platform.OS === 'android' ? { textAlignVertical: 'center' as const } : {})}
    />

    {value.length > 0 && (
      <Pressable
        onPress={() => setValue('')}
        className="ml-2 h-7 w-7 items-center justify-center rounded-full bg-neutral-200 active:opacity-80"
        accessibilityRole="button"
        hitSlop={8}
      >
        <Entypo name="cross" size={16} color="#666" />
      </Pressable>
    )}
  </View>
</View>

      {/* 글자수 카운트 */}
      <Text className="mt-1 self-end text-grayText body-xxs-medium">
        {count}/{maxLength}
      </Text>
    </ModalBottom>
  );
}
