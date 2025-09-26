import { TextInput, View, Text, TextInputProps } from 'react-native';

// 핸드폰 input Props 타입 정의
interface PhoneFormInputProps extends Omit<TextInputProps, 'onChangeText'> {
  label?: string; // 인풋 위에 표시할 라벨 (선택)
  required?: boolean; // 필수 여부 (* 표시)
  errorMessage?: string; // 에러 메시지 (문자열이 있으면 표시됨)
  className?: string; // 외부 Tailwind className
  onChangeText?: (text: string) => void; // 값 변경 핸들러 (필수는 아님)
}

export default function PhoneFormInput({
  label,
  required = false,
  value,
  onChangeText,
  placeholder = 'Enter phone number',
  keyboardType = 'phone-pad',
  errorMessage,
  className,
  ...rest
}: PhoneFormInputProps) {
  // -----------------------------
  // 번호 입력 시 숫자만 남기고 11자리 제한
  // -----------------------------
  const handleChange = (text: string) => {
    const cleanNumber = text.replace(/[^0-9]/g, '').slice(0, 11);
    onChangeText?.(cleanNumber); // 부모로 전달
  };

  return (
    <View className="w-full">
      {/* 라벨 */}
      {label && (
        <Text className="mb-1 text-customGray1 body-xs-medium">
          {label}
          {required && <Text className="text-errorColor">*</Text>}
        </Text>
      )}

      {/* 입력 박스 */}
      <TextInput
        className={`
          rounded-lg border p-3 text-black body-sm-medium
          ${errorMessage ? 'border-errorColor' : 'border-customGray1'}
          ${className ?? ''}
        `}
        value={value}
        onChangeText={handleChange}
        placeholder={placeholder}
        placeholderTextColor="#8C8C8C"
        keyboardType={keyboardType}
        maxLength={11} // 하드 제한
        autoCorrect={false}
        {...rest}
      />

      {/* 에러 메시지 */}
      {errorMessage && <Text className="mt-1 text-errorColor body-xxs-medium">{errorMessage}</Text>}
    </View>
  );
}
