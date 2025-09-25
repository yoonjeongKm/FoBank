import React, { useState } from 'react';
import { Text, View } from 'react-native';

import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import { useUpdatePrimaryAccount as useUpdatePrimaryAccountHook } from '@/features/asset/hooks/useAccountQuery';
import { useUpdatePrimaryCard as useUpdatePrimaryCardHook } from '@/features/asset/hooks/useCardQuery';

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
  /** 확인 핸들러 (추가 확장 가능성 위해 남겨둠) */
  onConfirm?: (id: number | null | undefined) => void;
  /** ✅ 직접 넘겨주는 acctId (계좌용) */
  acctId?: number;
  /** ✅ 직접 넘겨주는 cardId (카드용) */
  cardId?: number;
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
  acctId,
  cardId,
}: SetPrimaryItemModalProps) {
  const title = type === 'ACCOUNT' ? 'Set Primary Account' : 'Set Primary Card';
  const confirmText = 'Set Primary';

  // 계좌용과 카드용 훅을 조건부로 사용
  const updatePrimaryAccount = useUpdatePrimaryAccountHook(acctId ?? -1);
  const updatePrimaryCard = useUpdatePrimaryCardHook(cardId ?? -1);

  // 타입에 따라 적절한 뮤테이션 사용
  const mutation = type === 'ACCOUNT' ? updatePrimaryAccount : updatePrimaryCard;

  // ✅ 상태 관리: 성공/실패 메시지 모달용
  const [resultStatus, setResultStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleConfirm = async () => {
    try {
      await mutation.mutateAsync(); // 타입에 따라 적절한 뮤테이션 실행
      setResultStatus('success');
    } catch (error) {
      setResultStatus('error');
    }

    // onConfirm prop이 있으면 실행 (확장용)
    if (onConfirm) {
      const id = type === 'ACCOUNT' ? acctId : cardId;
      onConfirm(id);
    }
  };

  const handleResultClose = () => {
    setResultStatus('idle');
    onClose(); // 부모 모달 닫기
  };

  return (
    <>
      {/* 원래 계좌/카드 선택 모달 */}
      <AlertModal
        isVisible={isVisible && resultStatus === 'idle'}
        onClose={onClose}
        title={title}
        variant="double-confirm-btn"
        confirmText={confirmText}
        cancelText="Cancel"
        onConfirm={handleConfirm}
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

      {/* ✅ 성공 모달 */}
      <AlertModal
        isVisible={resultStatus === 'success'}
        onClose={handleResultClose}
        title="Success"
        variant="single-confirm-btn"
        confirmText="OK"
        onConfirm={handleResultClose}
      >
        <Text>
          Your primary {type === 'ACCOUNT' ? 'account' : 'card'} has been updated successfully.
        </Text>
      </AlertModal>

      {/* ✅ 실패 모달 */}
      <AlertModal
        isVisible={resultStatus === 'error'}
        onClose={handleResultClose}
        title="Error"
        variant="single-cancel-btn"
        confirmText="OK"
        onConfirm={handleResultClose}
      >
        <Text>
          Failed to update primary {type === 'ACCOUNT' ? 'account' : 'card'}. Please try again.
        </Text>
      </AlertModal>
    </>
  );
}
