// features/transfer/components/BankChooseModal.tsx
import React from "react";
import { View, FlatList, Text, ImageSourcePropType } from "react-native";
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
        columnWrapperStyle={{ gap: 12 }}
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
