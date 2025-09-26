import React, { useState } from "react";
import { View, FlatList, Text } from "react-native";
import ModalBottom from "@/features/shared/components/layout/modal-bottom/ModalBottom";
import BankTile from "@/features/transfer/components/BankTile";
import { BankChooseModalProps } from "../constants/typestorage";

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
  const [listWidth, setListWidth] = useState(0);
  const GAP = 12;                
  const H_PADDING = 4;            
  const itemWidth =
    listWidth > 0
      ? (listWidth - H_PADDING * 2 - GAP * (numColumns - 1)) / numColumns
      : 0;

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
        columnWrapperStyle={{ gap: GAP }}
        onLayout={(e) => setListWidth(e.nativeEvent.layout.width)}
        renderItem={({ item }) => (
          <View
            // ⬇️ flex-1 제거하고, 계산된 고정 폭 적용
            style={{ width: itemWidth, marginBottom: 12 }}
          >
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
        contentContainerStyle={{ paddingBottom: 12, paddingHorizontal: H_PADDING }}
      />
    </ModalBottom>
  );
}
