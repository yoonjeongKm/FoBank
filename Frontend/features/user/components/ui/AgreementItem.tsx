import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { LayoutAnimation, Pressable, Text, View } from 'react-native';

import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import type { AgreementItem as AgreementItemType } from '@/features/user/types/agreementList.model';

// AgreementItem 컴포넌트 props 타입 정의
interface AgreementItemProps {
  item: AgreementItemType; // UI 확장 타입 (title, content 포함)
  expanded: boolean;
  onToggle: (id: number, value: boolean) => void;
  onExpand: (id: number | null) => void;
}

export default function AgreementItem({ item, expanded, onToggle, onExpand }: AgreementItemProps) {
  return (
    <Pressable className="mb-3 rounded-lg border border-customGray2">
      {/* 약관 제목 영역 */}
      <Pressable className="flex-row items-center px-3 py-3">
        <CheckBox
          checked={item.isAgreed}
          onToggle={() => onToggle(item.agrmId, !item.isAgreed)}
          size={20}
        />

        <Text className="ml-3 flex-1 text-black body-sm-medium">
          {item.isRequired ? '[Required] ' : '[Optional] '}
          {item.title ?? item.agrmCode}
        </Text>

        <Pressable
          onPress={() => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            onExpand(expanded ? null : item.agrmId);
          }}
        >
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color="#666" />
        </Pressable>
      </Pressable>
      {/* 상세 약관 전문 */}
      {expanded && (
        <Pressable className="border-t border-gray-100 bg-gray-50 px-3 py-2">
          <Text className="text-sm text-gray-600">{item.content ?? '약관 내용이 없습니다.'}</Text>
        </Pressable>
      )}
    </Pressable>
  );
}
