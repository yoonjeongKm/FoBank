import React from 'react';
import { Text, View } from 'react-native';

import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';

type PrimaryType = 'ACCOUNT' | 'CARD';

interface ItemInfo {
  id?: number | null;
  acctNo?: string | null;
  nick?: string | null;
  name?: string;
}

interface SetPrimaryItemModalProps {
  /** 모달 표시 여부 */
  isVisible: boolean;
  /** 타입 (ACCOUNT = 계좌, CARD = 카드) */
  type: PrimaryType;
  /** 현재 설정된 주계좌 / 주카드 (반드시 존재) */
  currentPrimary: ItemInfo;
  /** 지금 선택한 계좌 / 카드 */
  targetItem: ItemInfo;
  /** 모달 닫기 핸들러 */
  onClose: () => void;
  /** 확인 핸들러 */
  onConfirm: (id: number | null | undefined) => void;
}

/**
 * SetPrimaryItemModal
 *
 * 계좌/카드 공용 주계좌(주카드) 설정 모달
 */
export default function SetPrimaryItemModal({
  isVisible,
  type,
  currentPrimary,
  targetItem,
  onClose,
  onConfirm,
}: SetPrimaryItemModalProps) {
  const title = type === 'ACCOUNT' ? 'Set Primary Account' : 'Set Primary Card';
  const confirmText = 'Set Primary';
  return (
    <AlertModal
      isVisible={isVisible}
      onClose={onClose}
      title={title}
      variant="double-confirm-btn"
      confirmText={confirmText}
      cancelText="Cancel"
      onConfirm={() => onConfirm(targetItem.id)}
    >
      {/* 현재 주 계좌/카드 */}
      <View className="mb-4 rounded-md bg-customGray3 px-3 py-2">
        <Text className="body-sm-bold">Current Primary</Text>
        <Text className="text-customGray1">
          {currentPrimary.nick ?? currentPrimary.name} ({currentPrimary.acctNo})
        </Text>
      </View>

      {/* 선택된 계좌/카드 */}
      <View className="mb-4 rounded-lg border border-primaryBlue1 bg-primaryBlue1/10 px-4 py-3">
        <Text className="text-primaryBlue1 body-sm-bold">
          Selected {type === 'ACCOUNT' ? 'Account' : 'Card'}
        </Text>
        <Text className="mt-1 text-customGray1">
          {targetItem.nick ?? targetItem.name} ({targetItem.acctNo})
        </Text>
      </View>

      <Text className="px-2 pt-2">
        Do you want to set this {type === 'ACCOUNT' ? 'account' : 'card'} as your new primary{' '}
        {type === 'ACCOUNT' ? 'account' : 'card'}?
      </Text>
    </AlertModal>
  );
}
