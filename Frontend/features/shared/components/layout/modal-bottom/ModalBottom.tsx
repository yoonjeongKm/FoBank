import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import BottomSheet, {
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { ModalBottomProps } from './ModalBottom.types';
import { colors } from '@/constants/colors';
import { Entypo } from '@expo/vector-icons';
import { useModalBottom } from '@/features/shared/components/layout/modal-bottom/useModalBottom';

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
  snapPoints = ['50%'],
  showBackdrop = true,
  icon,
}: ModalBottomProps) {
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

  const { bottomSheetRef, memoizedSnapPoints } = useModalBottom({
    isVisible,
    onClose,
    snapPoints,
  });

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={memoizedSnapPoints}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      onClose={onClose}
      handleIndicatorStyle={{ display: 'none' }}
    >
      <BottomSheetView className="space-y-3 bg-white">
        {/* 헤더 */}
        <View className="flex flex-row items-center px-8 pb-5">
          <View className="flex-1 flex-row items-center gap-4">
            {icon}
            <Text className="text-center font-bold text-gray-900 title-lg-bold">{title}</Text>
          </View>
          <TouchableOpacity onPress={onClose}>
            <Entypo name="cross" size={25} color={colors.black} />
          </TouchableOpacity>
        </View>

        {/* 컨텐츠 */}
        <View className="m-5 flex-1 space-y-3 px-2">{children}</View>
      </BottomSheetView>
    </BottomSheet>
  );
}

export default ModalBottom;
