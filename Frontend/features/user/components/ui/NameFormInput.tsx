import { TextInput, View, Text } from 'react-native';

interface NameFormInputProps {
  lastName: string; // 성
  middleName: string; // 중간 이름
  firstName: string; // 이름
  onChangeLastName: (text: string) => void;
  onChangeMiddleName: (text: string) => void;
  onChangeFirstName: (text: string) => void;
  required?: boolean; // 필수 여부 (Last, First Name 기준)
  errorMessage?: string; // 에러 메시지 (추가적인 공통 에러)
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
  // 영어 알파벳 검사 (정규식)
  const isEnglish = (value: string) => /^[a-zA-Z]*$/.test(value);

  // Last Name 유효성 검사
  const lastNameError =
    (required && !lastName.trim() && 'Last Name is required.') ||
    (!isEnglish(lastName) && 'Only English letters are allowed.');

  // First Name 유효성 검사
  const firstNameError =
    (required && !firstName.trim() && 'First Name is required.') ||
    (!isEnglish(firstName) && 'Only English letters are allowed.');

  // Middle Name은 필수 아님 → 영어 검사만 적용
  const middleNameError =
    middleName && !isEnglish(middleName) ? 'Only English letters are allowed.' : null;

  return (
    <View className="w-full">
      {/* Last Name */}
      <View className="mb-4">
        <Text className="mb-1 text-customGray1 body-xs-medium">
          Last Name {required && <Text className="text-errorColor">*</Text>}
        </Text>
        <TextInput
          className={`
            rounded-lg border p-3 text-black body-sm-medium
            ${lastNameError ? 'border-errorColor' : 'border-customGray1'}
          `}
          placeholder="Kim"
          placeholderTextColor="#8C8C8C"
          value={lastName}
          onChangeText={onChangeLastName}
        />
        {lastNameError && (
          <Text className="mt-1 text-errorColor body-xxs-medium">{lastNameError}</Text>
        )}
      </View>

      {/* Middle Name */}
      <View className="mb-4">
        <Text className="mb-1 text-customGray1 body-xs-medium">
          Middle Name <Text className="text-customGray2">(Optional)</Text>
        </Text>
        <TextInput
          className={`
            rounded-lg border p-3 text-black body-sm-medium
            ${middleNameError ? 'border-errorColor' : 'border-customGray1'}
          `}
          placeholder="Marie"
          placeholderTextColor="#8C8C8C"
          value={middleName}
          onChangeText={onChangeMiddleName}
        />
        {middleNameError && (
          <Text className="mt-1 text-errorColor body-xxs-medium">{middleNameError}</Text>
        )}
      </View>

      {/* First Name */}
      <View className="mb-2">
        <Text className="mb-1 text-customGray1 body-xs-medium">
          First Name {required && <Text className="text-errorColor">*</Text>}
        </Text>
        <TextInput
          className={`
            rounded-lg border p-3 text-black body-sm-medium
            ${firstNameError ? 'border-errorColor' : 'border-customGray1'}
          `}
          placeholder="Yuna"
          placeholderTextColor="#8C8C8C"
          value={firstName}
          onChangeText={onChangeFirstName}
        />
        {firstNameError && (
          <Text className="mt-1 text-errorColor body-xxs-medium">{firstNameError}</Text>
        )}
      </View>

      {/* 공통 에러 메시지 (추가적인 에러 처리용) */}
      {errorMessage && !lastNameError && !firstNameError && (
        <Text className="mt-2 text-errorColor body-xxs-medium">{errorMessage}</Text>
      )}
    </View>
  );
}
