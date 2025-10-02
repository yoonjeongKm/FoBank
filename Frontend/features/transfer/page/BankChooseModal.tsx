import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  Text,
  View,
  FlatList,
  Dimensions,
} from 'react-native';
import BankTile from '@/features/transfer/components/BankTile';
import type { BankChooseModalProps } from '../constants/typestorage';

export default function BankChooseModal({
  visible,
  onClose,
  title = '금융기관 선택',
  data,
  onSelect,
  selectedId,
  numColumns = 3,
  emptyText = 'No banks',
}: BankChooseModalProps) {
  const [listWidth, setListWidth] = useState(0);
  const GAP = 12;
  const H_PADDING = 16; // 좌우 패딩
  const itemWidth =
    listWidth > 0 ? (listWidth - H_PADDING * 2 - GAP * (numColumns - 1)) / numColumns : 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/40">
        {/* 바텀 시트 컨테이너 */}
        <View
          className="rounded-t-2xl bg-white pt-4"
          style={{ maxHeight: Dimensions.get('window').height * 0.75 }}
        >
          {/* 핸들바 */}
          <View className="mb-3 h-1.5 w-12 self-center rounded-full bg-customGray1" />

          {/* 헤더 */}
          <View className="flex-row items-center justify-between px-6 mb-4">
            <Text className="title-lg-bold">{title}</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Text className="body-md-bold">Close</Text>
            </Pressable>
          </View>

          {/* 리스트 */}
          <FlatList
            data={data}
            keyExtractor={(item) => item.id}
            numColumns={numColumns}
            columnWrapperStyle={{ gap: GAP }}
            onLayout={(e) => setListWidth(e.nativeEvent.layout.width)}
            renderItem={({ item }) => (
              <View style={{ width: itemWidth, marginBottom: 12 }}>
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
              <View className="items-center py-12">
                <Text className="text-neutral-400 body-sm-medium">{emptyText}</Text>
              </View>
            }
            contentContainerStyle={{
              paddingBottom: 24,
              paddingHorizontal: H_PADDING,
            }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </Modal>
  );
}
