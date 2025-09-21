import { TextInput, View, Text, TextInputProps } from 'react-native';

// 이메일 input Props 타입 정의
interface EmailFormInputProps extends TextInputProps {
  label?: string; // 인풋 위에 표시할 라벨 (선택)
  required?: boolean; // 필수 여부 (* 표시, 기본값 false)
  errorMessage?: string; // 에러 메시지 (문자열이 있으면 표시됨)
  className?: string; // 외부에서 Tailwind className 추가할 때 사용
}

export default function EmailFormInput({
  label,
  required = false,
  value,
  onChangeText,
  placeholder = '이메일 입력', // 기본 placeholder
  keyboardType = 'email-address', // 이메일 전용 키보드
  errorMessage,
  className,
  ...rest
}: EmailFormInputProps) {
  return (
    <View className="w-full">
      {/* 라벨 영역 */}
      {label && (
        <Text className="mb-1 text-customGray1 body-xs-medium">
          {label}
          {required && <Text className="text-errorColor">*</Text>}
        </Text>
      )}

      {/* 인풋 박스 */}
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
        autoCapitalize="none" // 이메일 입력은 자동 대문자 방지
        autoCorrect={false} // 자동 수정 방지
        {...rest}
      />

      {/* 에러 메시지 */}
      {errorMessage && <Text className="mt-1 text-errorColor body-xxs-medium">{errorMessage}</Text>}
    </View>
  );
}
