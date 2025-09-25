import { useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';

import { useDeleteMyAccount } from '@/features/asset/hooks/useAccountQuery';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import { useAuthStore } from '@/features/shared/store/authStore';
import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';
import { GetMyAccountListResponse } from '@/features/asset/types/account/myAcct.response.dto';

type DeleteType = 'ACCOUNT' | 'CARD';

interface DeleteConfirmModalProps {
  isVisible: boolean;
  type: DeleteType;
  acctNo: string;
  name?: string | null;
  onClose: () => void;
}

export default function DeleteConfirmModal({
  isVisible,
  type,
  acctNo,
  name,
  onClose,
}: DeleteConfirmModalProps) {
  const queryClient = useQueryClient();
  const mainAccountId = useAuthStore.getState().user?.primaryAcctId;

  // Cached account list → find acctNo of primary account
  const cachedAccountList = queryClient.getQueryData<GetMyAccountListResponse['data']>(
    ASSET_QUERY_KEYS.ACCOUNT.LIST,
  );
  const mainAccountAcctNo = cachedAccountList?.accounts.find(
    (account) => account.acctId === mainAccountId,
  )?.acctNo;

  // Delete account hook
  const accountDelete = useDeleteMyAccount();

  // Status
  const isPending = type === 'ACCOUNT' ? accountDelete.isPending : false;
  const isError = type === 'ACCOUNT' ? accountDelete.isError : false;

  // Check if main account
  const isMainAccount = type === 'ACCOUNT' && acctNo === mainAccountAcctNo;

  const [isSuccessModal, setIsSuccessModal] = useState(false);

  const handleDelete = () => {
    if (isMainAccount) {
      console.warn('Primary account cannot be deleted.');
      onClose();
      return;
    }

    if (type === 'ACCOUNT') {
      accountDelete.mutate(acctNo, {
        onSuccess: () => {
          console.log('Account unlinked successfully:', acctNo);
          onClose();
          setIsSuccessModal(true);
        },
        onError: (err) => {
          console.error('Account unlink failed:', err);
        },
      });
    } else {
      console.warn('Card unlink API is not implemented yet.');
      onClose();
    }
  };

  const guideMessage = isMainAccount
    ? 'This account is set as your primary account and cannot be deleted.'
    : type === 'ACCOUNT'
      ? 'If you unlink this account, it will no longer be managed.\nYou will not be able to check balance or transactions.\nDo you want to continue?'
      : 'If you unlink this card, it will no longer be managed.\nYou will not be able to check usage history or benefits.\nDo you want to continue?';

  return (
    <>
      {/* Delete confirmation modal */}
      <AlertModal
        isVisible={isVisible}
        onClose={onClose}
        title={type === 'ACCOUNT' ? 'Unlink Account' : 'Unlink Card'}
        variant="double-cancel-btn"
        confirmText={isPending ? 'Unlinking...' : 'Unlink'}
        cancelText="Cancel"
        onConfirm={handleDelete}
      >
        <View className="my-2 rounded-md bg-customGray3 px-3 py-2">
          <Text className="font-bold text-black">
            {name ?? (type === 'ACCOUNT' ? 'My Account' : 'My Card')} ({acctNo})
          </Text>
        </View>

        <Text className="px-2 pt-2">{guideMessage}</Text>

        {isError && !isMainAccount && (
          <Text className="mt-2 px-2 text-errorColor">
            Failed to unlink. Please try again later.
          </Text>
        )}
      </AlertModal>

      <AlertModal
        isVisible={isSuccessModal}
        onClose={() => setIsSuccessModal(false)}
        title="Success"
        variant="single-confirm-btn"
        confirmText="OK"
        onConfirm={() => {
          setIsSuccessModal(false);
          router.back();
        }}
      >
        <Text className="px-2">The account has been successfully unlinked.</Text>
      </AlertModal>
    </>
  );
}
