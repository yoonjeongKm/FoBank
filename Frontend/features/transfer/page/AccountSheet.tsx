import React from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import ModalBottom from "@/features/shared/components/layout/modal-bottom/ModalBottom";
import { TransferAccountItem } from "./TransferPage";
import AccountRow from "../components/AccountRow";

type AccountsSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** 기본값: '내 계좌' (다국어면 바꿔서 전달) */
  title?: string;
  /** 리스트/내용 영역 (스크롤은 내부 FlatList/ScrollView로) */
  data: TransferAccountItem[];                         // ✅ 리스트 전체 전달
  onSelect?: (item: TransferAccountItem) => void;      // 항목 선택 콜백
  snapPoints?: string[];                               // 예: ["75%"]
  logoSize?: number;                                   // 기본 로고 크기 (item.logoSize 없을 때 사용)
  footer?: React.ReactNode;
};

export default function AccountsSheet({
  visible,
  onClose,
  title = "내 계좌",
  data,
  onSelect,
  snapPoints = ["75%"],
  logoSize = 20,
  footer,
}: AccountsSheetProps) {
  return (
    <ModalBottom
      isVisible={visible}
      onClose={onClose}
      title={title}
      snapPoints={snapPoints}
      showBackdrop
    >
      {/* 틀만 제공: 위는 내용, 아래는 고정 푸터 */}
      <View className="flex-1">
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              className="px-4 py-3 active:opacity-80"
              onPress={() => {
                onSelect?.(item);
                onClose();
              }}
            >
              <AccountRow
                bankLogoUrl={item.bankLogoUrl}
                acctNick={item.acctNick}
                acctNo={item.acctNo}
                logoSize={item.logoSize ?? logoSize}
              />
            </Pressable>
          )}
          ItemSeparatorComponent={() => <View className="h-3" />}
          ListEmptyComponent={
            <View className="py-12 items-center">
              <Text className="body-sm-medium text-grayText">No accounts</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 12 }}
        />
        {footer ? <View className="mt-4">{footer}</View> : null}
      </View>
    </ModalBottom>
  );
}