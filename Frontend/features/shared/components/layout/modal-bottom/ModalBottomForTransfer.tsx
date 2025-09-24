import React from 'react';
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import type { ModalBottomProps } from './modalBottom.props';

type Props = ModalBottomProps & {
  /** 모달 높이 비율 (0~1), 기본 0.75 */
  heightRatio?: number;
  /** 가운데 컨텐츠를 ScrollView로 감싸서 스크롤할지 (FlatList 넣을 땐 false 권장) */
  scrollable?: boolean;
  /** 하단 고정 푸터 */
  footer?: React.ReactNode;
};

function ModalBottomForTransfer({
  isVisible,
  onClose,
  title,
  children,
  showBackdrop = true,
  icon,
  rightHeaderChild,
  heightRatio = 0.75,
  scrollable = true,
  footer,
}: Props) {
  const { height: SCREEN_H } = Dimensions.get('window');
  const SHEET_H = Math.max(240, Math.min(SCREEN_H, Math.round(SCREEN_H * heightRatio))); // 최소 높이 가드

  return (
    <Modal visible={isVisible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        {/* 백드롭 */}
        {showBackdrop && <Pressable onPress={onClose} className="absolute inset-0 bg-black/50" />}

        {/* 모달 본문 */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'position' : undefined}
          keyboardVerticalOffset={0}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View
              className="rounded-t-2xl bg-white px-5 pt-3"
              style={{ height: SHEET_H }}
            >
              {/* 핸들바 */}
              <View className="mb-2 h-1 w-12 self-center rounded-full bg-customGray1" />

              {/* 헤더(고정) */}
              <View className="mb-4 flex-row items-center justify-between">
                <View className="ml-2 flex-row items-center">
                  {icon && <View className="mr-2">{icon}</View>}
                  <Text className=" title-lg-bold">{title}</Text>
                </View>
                <View>{rightHeaderChild}</View>
              </View>

              {/* 컨텐츠 영역(스크롤) */}
              <View className="flex-1">
                {scrollable ? (
                  <ScrollView
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 12 }}
                  >
                    <View className="flex-1">{children}</View>
                  </ScrollView>
                ) : (
                  // FlatList 같은 자체 스크롤 컴포넌트를 children으로 넣을 때 사용
                  <View className="flex-1">{children}</View>
                )}
              </View>

              {/* 푸터(고정) */}
              {footer ? <View className="pt-3">{footer}</View> : null}
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export default ModalBottomForTransfer;