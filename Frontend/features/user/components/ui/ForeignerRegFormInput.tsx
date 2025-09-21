import { TextInput, View, Text, TextInputProps } from 'react-native';

// 외국인 등록증 input Props 타입 정의
interface ForeignerRegFormInputProps extends TextInputProps {
  label?: string; // 라벨 (옵션)
  required?: boolean; // 필수 여부
  errorMessage?: string; // 에러 메시지
  className?: string; // 외부 스타일 확장
}

export default function ForeignerRegFormInput({
  label,
  required = false,
  value,
  onChangeText,
  placeholder = '외국인 등록번호 입력 (예: 123456-1234567)',
  keyboardType = 'number-pad', // 숫자 전용 키보드
  errorMessage,
  className,
  ...rest
}: ForeignerRegFormInputProps) {
  return (
    <View className="w-full">
      {/* 라벨 */}
      {label && (
        <Text className="mb-1 text-customGray1 body-xs-medium">
          {label}
          {required && <Text className="text-errorColor">*</Text>}
        </Text>
      )}

      {/* 입력창 */}
      <TextInput
        className={`
          rounded-lg border p-3 text-black body-sm-medium
          ${errorMessage ? 'border-errorColor' : 'border-customGray1'}
          ${className ?? ''}
        `}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType={keyboardType}
        maxLength={14} // "######-#######" = 13자리 + 하이픈
        {...rest}
      />

      {/* 에러 메시지 */}
      {errorMessage && <Text className="mt-1 text-errorColor body-xxs-medium">{errorMessage}</Text>}
    </View>
  );
}
