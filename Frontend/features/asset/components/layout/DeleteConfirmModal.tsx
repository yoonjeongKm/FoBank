import React from 'react';
import { Text, View } from 'react-native';

import { useDeleteMyAccountNickname } from '@/features/asset/hooks/useAccountQuery';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';

type DeleteType = 'ACCOUNT' | 'CARD';

interface DeleteConfirmModalProps {
  /** 모달 표시 여부 */
  isVisible: boolean;
  /** 삭제 대상 타입 ("ACCOUNT" = 계좌, "CARD" = 카드) */
  type: DeleteType;
  /** 계좌번호 or 카드번호 */
  id: string;
  /** 별칭(닉네임) - 없으면 기본 이름("내 계좌"/"내 카드") */
  name?: string | null;
  /** 모달 닫기 핸들러 */
  onClose: () => void;
}

/**
 * DeleteConfirmModal
 *
 * 계좌/카드 연결 해지 시 사용자에게 확인을 요청하는 공용 모달 컴포넌트
 *
 * - `type`에 따라 안내 문구와 삭제 API가 달라집니다.
 *   - ACCOUNT: 계좌 연결 해지 → 계좌 거래내역/잔액 확인 불가
 *   - CARD: 카드 연결 해지 → 카드 사용내역/혜택 확인 불가
 *
 * - `id`와 `name`을 전달받아 제목에 함께 표시됩니다.
 * - `isPending` 상태일 때 버튼 텍스트는 "해지 중..." 으로 표시됩니다.
 * - `isError` 상태일 때는 에러 메시지가 표시됩니다.
 *
 * ✅ 사용 예시:
 * ```tsx
 * <DeleteConfirmModal
 *   isVisible={activeModal === 'ALERT'}
 *   type="ACCOUNT"
 *   id={acctNo}
 *   name={acctNick}
 *   onClose={() => setActiveModal('NONE')}
 * />
 * ```
 */
export default function DeleteConfirmModal({
  isVisible,
  type,
  id,
  name,
  onClose,
}: DeleteConfirmModalProps) {
  const accountDelete = useDeleteMyAccountNickname();
  const cardDelete = useDeleteMyAccountNickname(); // ⚠️ TODO: 카드 삭제용 hook으로 교체 필요

  const isPending = type === 'ACCOUNT' ? accountDelete.isPending : cardDelete.isPending;
  const isError = type === 'ACCOUNT' ? accountDelete.isError : cardDelete.isError;

  const handleDelete = () => {
    if (type === 'ACCOUNT') {
      accountDelete.mutate(id, {
        onSuccess: () => {
          console.log('계좌 해지 성공:', id);
          onClose();
        },
        onError: (err) => {
          console.error('계좌 해지 실패:', err);
        },
      });
    } else {
      cardDelete.mutate(id, {
        onSuccess: () => {
          console.log('카드 해지 성공:', id);
          onClose();
        },
        onError: (err) => {
          console.error('카드 해지 실패:', err);
        },
      });
    }
  };

  const guideMessage =
    type === 'ACCOUNT'
      ? '계좌 연결을 해지하면 더 이상 관리되지 않으며\n거래 내역과 잔액 확인이 불가능합니다.\n계속 진행하시겠습니까?'
      : '카드 연결을 해지하면 더 이상 관리되지 않으며\n사용 내역과 혜택 확인이 불가능합니다.\n계속 진행하시겠습니까?';

  return (
    <AlertModal
      isVisible={isVisible}
      onClose={onClose}
      title={type === 'ACCOUNT' ? '계좌 연결 해지' : '카드 연결 해지'}
      variant="double-cancel-btn"
      confirmText={isPending ? '해지 중...' : '해지'}
      cancelText="취소"
      onConfirm={handleDelete}
    >
      <View className="my-2 rounded-md bg-customGray3 px-3 py-2">
        <Text className="font-bold text-black">
          {name ?? (type === 'ACCOUNT' ? '내 계좌' : '내 카드')} ({id})
        </Text>
      </View>

      <Text className="px-2 pt-2">{guideMessage}</Text>

      {isError && (
        <Text className="mt-2 px-2 text-errorColor">
          해지에 실패했습니다. 잠시 후 다시 시도해주세요.
        </Text>
      )}
    </AlertModal>
  );
}
