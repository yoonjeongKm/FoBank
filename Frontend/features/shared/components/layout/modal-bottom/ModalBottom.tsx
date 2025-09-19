import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { useModalBottom } from '@/features/shared/components/layout/modal-bottom/useModalBottom';

import type { ModalBottomProps } from './modalBottom.props';

/**
 * ModalBottom 컴포넌트
 *
 * 하단 모달 창
 * - 상단: 핸들바, 아이콘, 제목
 * - 중간: children으로 받은 컨텐츠
 * - 하단: 커스터마이징 가능한 버튼
 */
function ModalBottom({
  isVisible,
  onClose,
  title,
  children,
  showBackdrop = true,
  icon,
}: ModalBottomProps) {
  const [contentHeight, setContentHeight] = useState(300); // 기본 높이값 (fallback)

  // 백드롭(모달 열릴때 뒤에 깔리는 배경)
  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) =>
      showBackdrop ? (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
          onPress={onClose}
        />
      ) : null,
    [onClose, showBackdrop],
  );

  const { bottomSheetRef } = useModalBottom({
    isVisible,
    onClose,
    snapPoints: [contentHeight], // 동적으로 측정된 높이 반영
  });

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={isVisible ? 0 : -1}
      snapPoints={[contentHeight]}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      onClose={onClose}
      handleIndicatorStyle={{
        backgroundColor: colors.customGray1,
        width: 50,
        height: 5,
        borderRadius: 3,
        alignSelf: 'center',
        marginTop: 3,
      }}
    >
      <BottomSheetView
        className="bg-white"
        onLayout={(e) => {
          setContentHeight(e.nativeEvent.layout.height);
        }}
      >
        {/* 헤더 */}
        <View className="flex flex-row items-center px-8">
          <View className="flex-1 flex-row items-center gap-4">
            {icon}
            <Text className="text-center font-bold text-gray-900 title-lg-bold">{title}</Text>
          </View>
        </View>

        {/* 컨텐츠 */}
        <View className="m-5 mb-10 space-y-3">{children}</View>
      </BottomSheetView>
    </BottomSheet>
  );
}

export default ModalBottom;
