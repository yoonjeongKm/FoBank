import { Ionicons } from '@expo/vector-icons';
import { Controller, FormProvider } from 'react-hook-form';
import { Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import AliasEditInputField from '@/features/asset/components/ui/AliasEditInputField';
import { useEditAliasForm } from '@/features/asset/hooks/useEditAliasForm';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import { Button } from '@/features/shared/components/ui/button/Button';

interface EditAccountAliasModalProps {
  isVisible: boolean;
  onClose: () => void;
  acctNo: string;
  acctNick: string;
}

export default function EditAccountAliasModal({
  isVisible,
  onClose,
  acctNo,
  acctNick,
}: EditAccountAliasModalProps) {
  const methods = useEditAliasForm({ acctNo, acctNick });
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = methods;

  const onSubmit = handleSubmit((data) => {
    console.log('수정된 별칭:', data.acctNick);
    console.log('계좌번호:', data.acctNo);
    onClose();
  });

  const handleClose = () => {
    reset({ acctNo, acctNick });
    onClose();
  };

  return (
    <ModalBottom isVisible={isVisible} onClose={handleClose} title="계좌 별칭 변경">
      <FormProvider {...methods}>
        <View>
          <Text className="px-2 pb-2 text-customGray1 body-md-medium">계좌 별명</Text>

          <Controller
            name="acctNick"
            control={control}
            rules={{
              required: '계좌 별칭을 입력해주세요.',
              validate: (value) => {
                if (!value) return '계좌 별칭을 입력해주세요.';
                if (/^[가-힣]{1,15}$/.test(value)) return true; // 한글 15자 이하
                if (/^[A-Za-z0-9]{1,30}$/.test(value)) return true; // 영문/숫자 30자 이하
                return '최대 한글 15자, 영문/숫자 30자까지 입력 가능';
              },
            }}
            render={({ field: { value, onChange } }) => (
              <AliasEditInputField
                value={value}
                onChangeText={onChange}
                onSubmitEditing={onSubmit}
              />
            )}
          />

          {/* 안내 또는 에러 */}
          <View className="mt-1 flex flex-row items-center gap-1 px-1">
            <Ionicons
              name="alert-circle-outline"
              size={16}
              color={errors.acctNick ? 'red' : colors.customGray1}
            />
            <Text
              className={`body-sm-medium ${errors.acctNick ? 'text-errorColor' : 'text-customGray1'}`}
            >
              {errors.acctNick
                ? errors.acctNick.message?.toString()
                : '최대 한글 15자, 영문/숫자 30자까지 입력 가능'}
            </Text>
          </View>

          <View className="mt-5">
            <Button onPress={onSubmit} className="w-full">
              <Text className="text-white body-md-bold">저장</Text>
            </Button>
          </View>
        </View>
      </FormProvider>
    </ModalBottom>
  );
}
