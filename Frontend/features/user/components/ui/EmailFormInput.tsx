import { TextInput, View, Text, TextInputProps } from 'react-native';
import { colors } from '@/constants/colors'; // placeholder 색상 통일 (customGray2)

interface EmailFormInputProps extends TextInputProps {
  label?: string; // 인풋 위에 표시할 라벨 (선택)
  required?: boolean; // 필수 여부 (* 표시, 기본값 false)
  errorMessage?: string; // 에러 메시지 (문자열이 있으면 표시됨)
  className?: string; // 외부에서 Tailwind className 추가할 때 사용
}

export default function EmailFormInput({
  label = 'Email', // 기본 라벨 값
  required = false,
  value,
  onChangeText,
  placeholder = 'example@email.com', // 기본 placeholder 예시
  keyboardType = 'email-address',
  errorMessage,
  className,
  ...rest
}: EmailFormInputProps) {
  return (
    <View className="w-full">
      {/* 라벨 영역 */}
      <Text className="mb-1 text-customGray1 body-xs-medium">
        {label}
        {required && <Text className="text-errorColor">*</Text>}
      </Text>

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
        placeholderTextColor={colors.customGray1} // placeholder 색상 지정
        keyboardType={keyboardType}
        autoCapitalize="none" // 이메일 자동 대문자 방지
        autoCorrect={false} // 자동 수정 방지
        {...rest}
      />

      {/* 에러 메시지 */}
      {errorMessage && <Text className="mt-1 text-errorColor body-xxs-medium">{errorMessage}</Text>}
    </View>
  );
}
