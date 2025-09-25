import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import AccountRow from '../components/AccountRow';
import ModalBottomForTransfer from '@/features/shared/components/layout/modal-bottom/ModalBottomForTransfer';
import { TransferAccountItem } from '../constants/typestorage';

type AccountsSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  data: TransferAccountItem[];
  onSelect?: (item: TransferAccountItem) => void;
  logoSize?: number;
  footer?: React.ReactNode;
};

export default function AccountsSheet({
  visible,
  onClose,
  title = 'My Accounts',
  data,
  onSelect,
  logoSize = 20,
  footer,
}: AccountsSheetProps) {
  return (
    <ModalBottomForTransfer
      isVisible={visible}
      onClose={onClose}
      title={title}
      heightRatio={0.75}   // 모달 높이(75%)
      scrollable={false}   // FlatList를 children으로 쓰므로 false
      footer={footer}      // 고정 푸터
    >
      <FlatList
        style={{ flex: 1 }}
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
          <View className="items-center py-12">
            <Text className="text-grayText body-sm-medium">No accounts</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      />
    </ModalBottomForTransfer>
  );
}

