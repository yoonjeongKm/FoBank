import React from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import type { ModalBottomProps } from './modalBottom.props';

function ModalBottom({
  isVisible,
  onClose,
  title,
  children,
  showBackdrop = true,
  icon,
  rightHeaderChild
}: ModalBottomProps) {
  return (
    <Modal visible={isVisible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        {/* 백드롭 */}
        {showBackdrop && <Pressable onPress={onClose} className="absolute inset-0 bg-black/50" />}
        {/* 모달 본문 (KeyboardAvoidingView로 감싸기) */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'position' : undefined}
          keyboardVerticalOffset={0}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View className="rounded-t-2xl bg-white px-5 pb-6 pt-3">
              {/* 핸들바 */}
              <View className="mb-2 h-1 w-12 self-center rounded-full bg-customGray1" />

              {/* 헤더 */}
              <View className='flex flex-row justify-between'>
                <View className="mb-6 ml-2 flex-row items-center">
                  {icon && <View className="mr-2">{icon}</View>}
                  <Text className="text-gray-900 title-lg-bold">{title}</Text>
                </View>
                <View>
                   {rightHeaderChild}
                </View>
              </View>

              {/* 컨텐츠 */}
              <View className="space-y-3">{children}</View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export default ModalBottom;
