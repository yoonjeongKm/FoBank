import { TextInput, View, Text } from 'react-native';

interface NameFormInputProps {
  lastName: string; // 성
  middleName: string; // 중간 이름
  firstName: string; // 이름
  onChangeLastName: (text: string) => void;
  onChangeMiddleName: (text: string) => void;
  onChangeFirstName: (text: string) => void;
  required?: boolean; // 필수 여부
  errorMessage?: string; // 에러 메시지
}

export default function NameFormInput({
  lastName,
  middleName,
  firstName,
  onChangeLastName,
  onChangeMiddleName,
  onChangeFirstName,
  required = false,
  errorMessage,
}: NameFormInputProps) {
  return (
    <View className="w-full">
      {/* 라벨 */}
      <Text className="mb-1 text-customGray1 body-xs-medium">
        Full Name {required && <Text className="text-errorColor">*</Text>}
      </Text>

      {/* 이름 입력 영역 (성 / 중간 / 이름) */}
      <View className="flex-row gap-2">
        {/* 성 (Last Name) */}
        <TextInput
          className="flex-1 rounded-lg border border-customGray1 p-3 text-black body-sm-medium"
          placeholder="Last Name"
          value={lastName}
          onChangeText={onChangeLastName}
        />

        {/* 중간 이름 (Middle Name) */}
        <TextInput
          className="flex-1 rounded-lg border border-customGray1 p-3 text-black body-sm-medium"
          placeholder="Middle Name"
          value={middleName}
          onChangeText={onChangeMiddleName}
        />

        {/* 이름 (First Name) */}
        <TextInput
          className="flex-1 rounded-lg border border-customGray1 p-3 text-black body-sm-medium"
          placeholder="First Name"
          value={firstName}
          onChangeText={onChangeFirstName}
        />
      </View>

      {/* 에러 메시지 */}
      {errorMessage && <Text className="mt-1 text-errorColor body-xxs-medium">{errorMessage}</Text>}
    </View>
  );
}
