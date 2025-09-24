import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import type { AgreementListProps } from '@/features/user/types/agreementList.model';
import AgreementItem from '@/features/user/components/ui/AgreementItem';
import { Button } from '@/features/shared/components/ui/button/Button';
import { router, Href } from 'expo-router';

interface AgreementModalProps extends AgreementListProps {
  nextRoute?: Href; // 경로 타입 지정
  onComplete?: () => void;
}

export default function AgreementModal({
  agreements,
  onChange,
  onChangeAll,
  nextRoute,
  onComplete,
}: AgreementModalProps) {
  const [expanded, setExpanded] = useState<number | null>(null);

  const allChecked = agreements.every((a) => a.isAgreed);
  const allRequiredAgreed = agreements.filter((a) => a.isRequired).every((a) => a.isAgreed);

  const handleComplete = () => {
    console.log('약관 동의 완료:', agreements);

    // 모달 닫기
    if (onComplete) {
      onComplete();
    }

    // 페이지 이동 (약간의 지연을 두어 모달이 완전히 닫힌 후 이동)
    if (nextRoute) {
      setTimeout(() => {
        router.push(nextRoute);
      }, 100);
    }
  };

  return (
    <View className="max-h-[70vh] min-h-[400px]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 모두 동의하기 */}
        <Pressable
          className="mb-4 flex-row items-center rounded-lg bg-customGray3 px-3 py-4"
          onPress={() => onChangeAll(!allChecked)}
        >
          <CheckBox checked={allChecked} onToggle={() => onChangeAll(!allChecked)} size={22} />
          <Text className="title-md-bold ml-3 flex-1 text-black">모두 동의하기</Text>
        </Pressable>

        {/* 약관 리스트 */}
        {agreements.map((item) => (
          <AgreementItem
            key={item.agrmId}
            item={item}
            expanded={expanded === item.agrmId}
            onToggle={onChange}
            onExpand={setExpanded}
          />
        ))}
      </ScrollView>

      {/* 하단 버튼 */}
      <View className="border-customGray2 bg-white p-3">
        <Button
          fullWidth
          variant="primary"
          size="lg"
          disabled={!allRequiredAgreed}
          onPress={handleComplete}
        >
          <Text className="text-white body-md-bold">동의하고 진행하기</Text>
        </Button>
      </View>
    </View>
  );
}
