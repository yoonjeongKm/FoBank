import type { ReactNode } from 'react';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';

/**
 * TransactionDetailModal
 *
 * 계좌/카드 거래 상세 내역을 하단 모달로 보여주는 컴포넌트
 *
 * @prop {boolean} isVisible - 모달 표시 여부 (true면 열림)
 * @prop {() => void} onClose - 모달 닫기 핸들러
 * @prop {"card" | "account"} type - 거래 타입 ("card" = 카드 거래, "account" = 계좌 거래)
 * @prop {any | null} selectedTxDetail - 선택된 거래 상세 데이터
 *
 * 사용 예시:
 * <TransactionDetailModal
 *   isVisible={isModalVisible}
 *   onClose={closeModal}
 *   type="account"
 *   selectedTxDetail={selectedTxDetail}
 * />
 */
interface SettingModalProps {
  isVisible: boolean;
  onClose: () => void;
  children?: ReactNode;
  setTitle: string;
}

export default function SettingModal({
  isVisible,
  onClose,
  children,
  setTitle,
}: SettingModalProps) {
  return (
    <ModalBottom isVisible={isVisible} onClose={onClose} title={setTitle}>
      <View className="felx mb-5 px-2">{children}</View>
    </ModalBottom>
  );
}
