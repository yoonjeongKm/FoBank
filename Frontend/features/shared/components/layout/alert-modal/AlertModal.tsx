import type { ReactNode } from 'react';
import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';

type AlertModalVariant =
  | 'double-confirm-btn' // 취소(회색) + 확인(파랑)
  | 'double-cancel-btn' // 취소(회색) + 삭제(빨강)
  | 'single-confirm-btn' // 단일 확인(빨강)
  | 'single-cancel-btn'; // 단일 취소(회색)

interface AlertModalProps {
  isVisible: boolean;
  onClose: () => void;
  title?: string;
  children?: ReactNode;
  variant?: AlertModalVariant;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
}

export default function AlertModal({
  isVisible,
  onClose,
  title = 'Notification',
  children,
  variant,
  onConfirm,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
}: AlertModalProps) {
  const renderFooter = () => {
    switch (variant) {
      case 'double-confirm-btn': // 회색 + 파랑
        return (
          <View className="mt-6 flex-row gap-2">
            <Pressable className="flex-1 rounded bg-gray-200 py-3" onPress={onClose}>
              <Text className="text-center text-black">{cancelText}</Text>
            </Pressable>
            <Pressable className="flex-1 rounded bg-blue-500 py-3" onPress={onConfirm}>
              <Text className="text-center text-white">{confirmText}</Text>
            </Pressable>
          </View>
        );
      case 'double-cancel-btn': // 회색 + 빨강
        return (
          <View className="mt-6 flex-row gap-2">
            <Pressable className="flex-1 rounded bg-gray-200 py-3" onPress={onClose}>
              <Text className="text-center text-black">{cancelText}</Text>
            </Pressable>
            <Pressable className="flex-1 rounded bg-errorColor py-3" onPress={onConfirm}>
              <Text className="text-center text-white">{confirmText}</Text>
            </Pressable>
          </View>
        );
      case 'single-confirm-btn': // 빨강 1개
        return (
          <View className="mt-6">
            <Pressable className="w-full rounded bg-primaryBlue1 py-3" onPress={onConfirm}>
              <Text className="text-center text-white">{confirmText}</Text>
            </Pressable>
          </View>
        );
      case 'single-cancel-btn': // 회색 1개
        return (
          <View className="mt-6">
            <Pressable className="w-full rounded bg-errorColor py-3" onPress={onClose}>
              <Text className="text-center text-white">{cancelText}</Text>
            </Pressable>
          </View>
        );
      default:
        return (
          <View className="mt-6">
            <Pressable className="w-full rounded bg-gray-200 py-3" onPress={onClose}>
              <Text className="text-center">Close</Text>
            </Pressable>
          </View>
        );
    }
  };

  return (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 items-center justify-center bg-black/50" onPress={onClose}>
        {/* 내부 박스 */}
        <Pressable className="w-4/5 rounded-xl bg-white p-6" onPress={(e) => e.stopPropagation()}>
          {/* 타이틀 */}
          {title && <Text className="mb-4 title-lg-bold">{title}</Text>}

          {/* 모달 본문 */}
          <View>{children}</View>

          {/* Footer 버튼 */}
          {renderFooter()}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
