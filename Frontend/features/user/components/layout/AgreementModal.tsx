import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import type { AgreementListProps } from '@/features/user/types/agreementList.model';
import AgreementItem from '@/features/user/components/ui/AgreementItem';
import { Button } from '@/features/shared/components/ui/button/Button';
import { router, Href } from 'expo-router';

interface AgreementModalProps extends AgreementListProps {
  nextRoute?: Href;
  onComplete?: () => void;
  filterPrefixes?: string[];
  onPress?: () => void; // ✅ 외부 버튼 클릭 핸들러
}

export default function AgreementModal({
  agreements,
  onChange,
  onChangeAll,
  nextRoute,
  onComplete,
  filterPrefixes,
  onPress, // ✅ 추가
}: AgreementModalProps) {
  const [expanded, setExpanded] = useState<number | null>(null);

  const filteredAgreements =
    filterPrefixes && filterPrefixes.length > 0
      ? agreements.filter((a) => {
          const prefix = a.agrmCode.split('_')[0];
          return filterPrefixes.includes(prefix);
        })
      : agreements;

  const allChecked = filteredAgreements.every((a) => a.isAgreed);
  const allRequiredAgreed = filteredAgreements.filter((a) => a.isRequired).every((a) => a.isAgreed);

  const handleComplete = () => {
    onComplete?.();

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
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
        {/* 모두 동의하기 */}
        <Pressable
          className="mb-4 flex-row items-center rounded-lg bg-customGray3 px-3 py-4"
          onPress={() => onChangeAll(!allChecked)}
        >
          <CheckBox checked={allChecked} onToggle={() => onChangeAll(!allChecked)} size={22} />
          <Text className="title-md-bold ml-3 flex-1 text-black">Agree to All</Text>
        </Pressable>

        {/* 필수 약관 */}
        {requiredAgreements.length > 0 && (
          <>
            <Text className="mb-2 text-black body-md-bold">[Required] Terms</Text>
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
            <Text className="mb-2 mt-4 text-black body-md-bold">[Optional] Terms</Text>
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
          onPress={() => {
            if (onPress) {
              onPress(); // ✅ 외부 핸들러 실행
            } else {
              handleComplete(); // ✅ 기존 로직 실행
            }
          }}
        >
          <Text className="text-white body-md-bold">Agree and Continue</Text>
        </Button>
      </View>
    </View>
  );
}
