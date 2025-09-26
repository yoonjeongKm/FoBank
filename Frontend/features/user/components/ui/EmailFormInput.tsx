import { TextInput, View, Text, TextInputProps } from 'react-native';
import { colors } from '@/constants/colors';
import { Button } from '@/features/shared/components/ui/button/Button';

interface EmailFormInputProps extends TextInputProps {
  label?: string; // 인풋 위 라벨
  required?: boolean; // 필수 여부 (* 표시)
  errorMessage?: string; // 에러 메시지
  successMessage?: string; // 성공 메시지
  className?: string; // Tailwind 커스터마이징
  onPressCheck?: () => void; // 중복 검사 버튼 핸들러
  isChecking?: boolean; // 로딩 상태
  disabledCheck?: boolean; // 버튼 비활성화 여부
}

export default function EmailFormInput({
  label = 'Email',
  required = false,
  placeholder = 'example@email.com',
  keyboardType = 'email-address',
  errorMessage,
  successMessage,
  className,
  value,
  onChangeText,
  onPressCheck,
  isChecking,
  disabledCheck,
  ...rest
}: EmailFormInputProps) {
  return (
    <View className="w-full">
      {/* 라벨 */}
      <Text className="mb-1 text-customGray1 body-xs-medium">
        {label}
        {required && <Text className="text-errorColor">*</Text>}
      </Text>

      {/* 입력 박스 + 버튼 */}
      <View className="flex-row items-center gap-2">
        <TextInput
          className={`
            flex-1 rounded-lg border p-3 text-black body-sm-medium
            ${errorMessage ? 'border-errorColor' : successMessage ? 'border-primaryBlue1' : 'border-customGray1'}
            ${className ?? ''}
          `}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.customGray1}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
          {...rest}
        />

        {/* 중복 검사 버튼 */}
        {onPressCheck && (
          <Button
            variant="primary"
            size="md"
            onPress={onPressCheck}
            isLoading={isChecking}
            disabled={disabledCheck}
          >
            <Text className="text-white body-sm-bold">Check Duplicate</Text>
          </Button>
        )}
      </View>

      {/* 에러 메시지 */}
      {errorMessage && <Text className="mt-1 text-errorColor body-xxs-medium">{errorMessage}</Text>}

      {/* 성공 메시지 */}
      {successMessage && !errorMessage && (
        <Text className="mt-1 text-primaryBlue1 body-xxs-medium">{successMessage}</Text>
      )}
    </View>
  );
}
