// features/transfer/components/BankChooseModal.tsx
import React from "react";
import { View, FlatList, Text, ImageSourcePropType } from "react-native";
import ModalBottom from "@/features/shared/components/layout/modal-bottom/ModalBottom";
import BankTile from "@/features/transfer/components/BankTile";

export type BankItem = {
  id: string;
  name: string;
  logo?: string | ImageSourcePropType;   // URL 또는 require(...)
  code:string;
};

type BankChooseModalProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;                         // 기본: '금융기관 선택'
  data: BankItem[];                       // ✅ 호출부에서 주입
  onSelect?: (bank: BankItem) => void;    // 한 항목 눌렀을 때
  selectedId?: string;                    // 선택 표시(옵션)
  numColumns?: number;                    // 기본 3
  snapPoints?: string[];                  // 기본 ['75%']
  emptyText?: string;                     // 기본 'No banks'
};

export default function BankChooseModal({
  visible,
  onClose,
  title = "금융기관 선택",
  data,
  onSelect,
  selectedId,
  numColumns = 3,
  snapPoints = ["75%"],
  emptyText = "No banks",
}: BankChooseModalProps) {
  return (
    <ModalBottom
      isVisible={visible}
      onClose={onClose}
      title={title}
      snapPoints={snapPoints}
      showBackdrop
    >
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        // 가로 간격
        columnWrapperStyle={{ gap: 12 }}
        // 세로 간격은 아이템 래퍼의 mb로 처리
        renderItem={({ item }) => (
          <View className="flex-1 mb-3">
            <BankTile
              name={item.name}
              logo={item.logo}
              bankCode={item.code}
              selected={selectedId === item.id}
              onPress={() => {
                onSelect?.(item);
                onClose();
              }}
              className="bg-grayBackground"
              logoSize={28}
              tileHeight={96}
            />
          </View>
        )}
        ListEmptyComponent={
          <View className="py-12 items-center">
            <Text className="body-sm-medium text-neutral-400">{emptyText}</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 12, paddingHorizontal: 4 }}
      />
    </ModalBottom>
  );
}
