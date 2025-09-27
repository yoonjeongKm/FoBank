import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Controller, FormProvider } from 'react-hook-form';
import { Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import AliasEditInputField from '@/features/asset/components/ui/AliasEditInputField';
import { useUpdateMyAccountNickname } from '@/features/asset/hooks/useAccountQuery';
import { useEditAliasForm } from '@/features/asset/hooks/useEditAliasForm';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import { Button } from '@/features/shared/components/ui/button/Button';

interface EditAccountAliasModalProps {
  isVisible: boolean;
  onClose: () => void;
  acctNo?: string;
  acctNick?: string;
}

export default function EditAccountAliasModal({
  isVisible,
  onClose,
  acctNo,
  acctNick,
}: EditAccountAliasModalProps) {
  const methods = useEditAliasForm({
    acctNo: acctNo ?? '',
    acctNick: acctNick ?? '',
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = methods;

  const updateNickname = useUpdateMyAccountNickname();

  // AlertModal 상태
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const submitHandler = handleSubmit(async (data) => {
    if (!data.acctNo) {
      setAlertMessage('Account number is missing. Cannot update alias.');
      setIsSuccess(false);
      setAlertVisible(true);
      return;
    }

    try {
      await updateNickname.mutateAsync({
        acctNo: data.acctNo,
        acctNick: data.acctNick?.trim() ?? '',
      });

      setAlertMessage('The account alias has been successfully updated.');
      setIsSuccess(true);
      setAlertVisible(true);

      reset({
        acctNo: data.acctNo,
        acctNick: data.acctNick?.trim() ?? '',
      });
    } catch (error) {
      console.error('Failed to update alias:', error);
      setAlertMessage('Failed to update the account alias. Please try again.');
      setIsSuccess(false);
      setAlertVisible(true);
    }
  });

  const handleClose = () => {
    reset({
      acctNo: acctNo ?? '',
      acctNick: acctNick ?? '',
    });
    onClose();
  };

  if (!acctNo) {
    return null;
  }

  return (
    <>
      {/* 별칭 수정 모달 */}
      <ModalBottom isVisible={isVisible} onClose={handleClose} title="Edit Account Alias">
        <FormProvider {...methods}>
          <View>
            <Text className="px-2 pb-2 text-customGray1 body-md-medium">Account Alias</Text>

            <Controller
              name="acctNick"
              control={control}
              rules={{
                required: 'Please enter an account alias.',
                validate: (value) => {
                  const trimmed = value?.trim();
                  if (!trimmed) return 'Please enter an account alias.';
                  if (/^[가-힣]{1,15}$/.test(trimmed)) return true; // 최대 15자 한글
                  if (/^[A-Za-z0-9]{1,30}$/.test(trimmed)) return true; // 최대 30자 영문+숫자
                  return 'Alias must be up to 15 Korean characters or 30 English letters/numbers.';
                },
              }}
              render={({ field: { value, onChange } }) => (
                <AliasEditInputField
                  value={value}
                  onChangeText={(text) => onChange(text)}
                  onSubmitEditing={submitHandler}
                />
              )}
            />

            {/* Info or Error */}
            <View className="mt-1 flex flex-row items-center gap-1 px-1">
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={errors.acctNick ? 'red' : colors.customGray1}
              />
              <Text
                className={`body-sm-medium ${
                  errors.acctNick ? 'text-errorColor' : 'text-customGray1'
                }`}
              >
                {errors.acctNick
                  ? errors.acctNick.message?.toString()
                  : 'Alias must be up to 15 Korean characters or 30 English letters/numbers.'}
              </Text>
            </View>

            <View className="mt-5">
              <Button
                onPress={submitHandler}
                className={'w-full'}
                disabled={updateNickname.isPending}
              >
                <Text className="text-white body-md-bold">
                  {updateNickname.isPending ? 'Saving...' : 'Save'}
                </Text>
              </Button>
            </View>
          </View>
        </FormProvider>
      </ModalBottom>

      {/* 성공/실패 Alert 모달 */}
      <AlertModal
        isVisible={alertVisible}
        onClose={() => {
          setAlertVisible(false);
          if (isSuccess) onClose();
        }}
        title="Notification"
        variant="single-confirm-btn"
        confirmText="Confirm"
        onConfirm={() => {
          setAlertVisible(false);
          if (isSuccess) onClose();
        }}
      >
        <Text className="body-md-medium">{alertMessage}</Text>
      </AlertModal>
    </>
  );
}
