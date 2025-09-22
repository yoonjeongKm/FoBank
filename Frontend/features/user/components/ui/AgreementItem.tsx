import React from 'react';
import { View, Text, Pressable, LayoutAnimation } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import type { AgreementItem as AgreementItemType } from '@/features/user/types/agreementList.model';

// AgreementItem 컴포넌트 props 타입 정의
interface AgreementItemProps {
  item: AgreementItemType; // 약관 데이터 (agrmId, title, required, detail, isAgreed, agreedAt)
  expanded: boolean; // 현재 약관이 펼쳐져 있는지 여부
  onToggle: (id: number, value: boolean) => void; // 체크 상태 토글 콜백
  onExpand: (id: number | null) => void; // 상세내용 펼침/닫힘 토글 콜백
}

export default function AgreementItem({ item, expanded, onToggle, onExpand }: AgreementItemProps) {
  return (
    <View className="mb-3 rounded-lg border border-customGray2">
      {/* 약관 제목 영역 (체크박스 + 텍스트 + 화살표 버튼) */}
      <View className="flex-row items-center px-3 py-3">
        {/* 체크박스 (여기를 눌렀을 때만 동의 여부 변경) */}
        <CheckBox
          checked={item.isAgreed}
          onToggle={() => onToggle(item.agrmId, !item.isAgreed)} // agrmId 사용
          size={20}
        />

        {/* 제목 텍스트 (눌러도 체크 상태 안 바뀜) */}
        <Text className="ml-3 flex-1 text-black body-sm-medium">
          {item.required ? '[필수] ' : '[선택] '}
          {item.title}
        </Text>

        {/* 펼치기 버튼 (상세 약관 보기 토글) */}
        <Pressable
          onPress={() => {
            // 자연스러운 애니메이션 적용
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            // 이미 펼쳐져 있으면 닫기, 아니면 펼치기
            onExpand(expanded ? null : item.agrmId); // agrmId 사용
          }}
        >
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color="#666" />
        </Pressable>
      </View>

      {/* 상세 약관 전문 (펼쳐졌을 때만 표시) */}
      {expanded && (
        <View className="border-t border-gray-100 bg-gray-50 px-3 py-2">
          <Text className="text-sm text-gray-600">{item.detail}</Text>
        </View>
      )}
    </View>
  );
}
