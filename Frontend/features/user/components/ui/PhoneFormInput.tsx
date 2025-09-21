import { TextInput, View, Text, TextInputProps } from 'react-native';

// 핸드폰 input Props 타입 정의
interface PhoneFormInputProps extends TextInputProps {
  label?: string; // 인풋 위에 표시할 라벨 (선택)
  required?: boolean; // 필수 여부 (* 표시, 기본값 false)
  errorMessage?: string; // 에러 메시지 (문자열이 있으면 표시됨)
  className?: string; // 외부에서 Tailwind className 추가할 때 사용
}

export default function PhoneFormInput({
  label,
  required = false, // 기본값 false
  value,
  onChangeText,
  placeholder = '휴대폰 번호 입력', // 기본 placeholder
  keyboardType = 'phone-pad', // 기본 키보드 타입 → 숫자 키패드
  errorMessage,
  className,
  ...rest // 나머지 TextInputProps 전달 (ex: maxLength, secureTextEntry 등)
}: PhoneFormInputProps) {
  return (
    <View className="w-full">
      {/* 라벨 영역 */}
      {label && (
        <Text className="mb-1 text-customGray1 body-xs-medium">
          {label} {/* required=true면 라벨 옆에 빨간 * 표시 */}
          {required && <Text className="text-errorColor">*</Text>}
        </Text>
      )}

      {/* 인풋 박스 */}
      <TextInput
        className={`
          rounded-lg border p-3 text-black body-sm-medium
          ${errorMessage ? 'border-errorColor' : 'border-customGray1'} // 에러 있으면 빨간색, 아니면 회색 border
          ${className ?? ''} // 외부에서 추가 className 적용
        `}
        value={value} // 입력값
        onChangeText={onChangeText} // 값 변경 핸들러
        placeholder={placeholder} // placeholder (기본은 '휴대폰 번호 입력')
        keyboardType={keyboardType} // 키보드 타입 (기본은 phone-pad)
        {...rest} // 나머지 props 전달
      />

      {/* 에러 메시지 표시 영역 */}
      {errorMessage && <Text className="mt-1 text-errorColor body-xxs-medium">{errorMessage}</Text>}
    </View>
  );
}
