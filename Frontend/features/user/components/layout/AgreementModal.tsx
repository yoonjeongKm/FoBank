import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import type { AgreementListProps } from '@/features/user/types/agreementList.model';
import AgreementItem from '@/features/user/components/ui/AgreementItem';
import { Button } from '@/features/shared/components/ui/button/Button';
import { router, Href } from 'expo-router';

interface AgreementModalProps extends AgreementListProps {
  nextRoute?: Href; // 완료 후 이동할 경로
  onComplete?: () => void; // 완료 시 실행할 콜백
  filterPrefixes?: string[]; // 약관 코드 접두사 필터링 (예: ['COMMON'])
}

export default function AgreementModal({
  agreements,
  onChange,
  onChangeAll,
  nextRoute,
  onComplete,
  filterPrefixes,
}: AgreementModalProps) {
  const [expanded, setExpanded] = useState<number | null>(null);

  // filterPrefixes로 agreements 필터링
  const filteredAgreements =
    filterPrefixes && filterPrefixes.length > 0
      ? agreements.filter((a) => {
          const prefix = a.agrmCode.split('_')[0]; // CODE_001 → CODE
          return filterPrefixes.includes(prefix);
        })
      : agreements;

  const allChecked = filteredAgreements.every((a) => a.isAgreed);
  const allRequiredAgreed = filteredAgreements.filter((a) => a.isRequired).every((a) => a.isAgreed);

  const handleComplete = () => {
    console.log('약관 동의 완료:', filteredAgreements);

    if (onComplete) {
      onComplete();
    }

    if (nextRoute) {
      setTimeout(() => {
        router.push(nextRoute);
      }, 100);
    }
  };

  const requiredAgreements = filteredAgreements.filter((a) => a.isRequired);
  const optionalAgreements = filteredAgreements.filter((a) => !a.isRequired);

  return (
    <View className="max-h-[70vh] min-h-[400px]">
      <ScrollView className="flex-1">
        {/* 모두 동의하기 */}
        <Pressable
          className="mb-4 flex-row items-center rounded-lg bg-customGray3 px-3 py-4"
          onPress={() => onChangeAll(!allChecked)}
        >
          <CheckBox checked={allChecked} onToggle={() => onChangeAll(!allChecked)} size={22} />
          <Text className="title-md-bold ml-3 flex-1 text-black">모두 동의하기</Text>
        </Pressable>

        {/* 필수 약관 */}
        {requiredAgreements.length > 0 && (
          <>
            <Text className="mb-2 text-black body-md-bold">[필수] 약관</Text>
            {requiredAgreements.map((item) => (
              <AgreementItem
                key={item.agrmId}
                item={item}
                expanded={expanded === item.agrmId}
                onToggle={onChange}
                onExpand={setExpanded}
              />
            ))}
          </>
        )}

        {/* 선택 약관 */}
        {optionalAgreements.length > 0 && (
          <>
            <Text className="mb-2 mt-4 text-black body-md-bold">[선택] 약관</Text>
            {optionalAgreements.map((item) => (
              <AgreementItem
                key={item.agrmId}
                item={item}
                expanded={expanded === item.agrmId}
                onToggle={onChange}
                onExpand={setExpanded}
              />
            ))}
          </>
        )}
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
