import { TextInput, View, Text } from 'react-native';
import React, { useState, useEffect } from 'react';

interface NameFormInputProps {
  lastName: string;
  middleName: string;
  firstName: string;
  onChangeLastName: (text: string) => void;
  onChangeMiddleName: (text: string) => void;
  onChangeFirstName: (text: string) => void;
  onValidityChange?: (isValid: boolean) => void; // ✅ 부모로 유효성 전달
  required?: boolean;
  errorMessage?: string;
}

export default function NameFormInput({
                                        lastName,
                                        middleName,
                                        firstName,
                                        onChangeLastName,
                                        onChangeMiddleName,
                                        onChangeFirstName,
                                        onValidityChange,
                                        required = false,
                                        errorMessage,
                                      }: NameFormInputProps) {
  const [touched, setTouched] = useState({
    last: false,
    middle: false,
    first: false,
  });

  const isEnglish = (value: string) => /^[a-zA-Z]*$/.test(value);

  const lastNameError =
    (required && !lastName.trim() && 'Last Name is required.') ||
    (!isEnglish(lastName) && 'Only English letters are allowed.');

  const firstNameError =
    (required && !firstName.trim() && 'First Name is required.') ||
    (!isEnglish(firstName) && 'Only English letters are allowed.');

  const middleNameError =
    middleName && !isEnglish(middleName) ? 'Only English letters are allowed.' : null;

  // ✅ 모든 필드 유효성 체크
  const isValid = !lastNameError && !firstNameError && !middleNameError;

  // 부모에 유효성 상태 전달
  useEffect(() => {
    onValidityChange?.(isValid);
  }, [isValid, onValidityChange]);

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
            ${touched.last && lastNameError ? 'border-errorColor' : 'border-customGray1'}
          `}
          placeholder="Kim"
          placeholderTextColor="#8C8C8C"
          value={lastName}
          onChangeText={onChangeLastName}
          onBlur={() => setTouched((prev) => ({ ...prev, last: true }))} // ✅ 터치 상태 기록
        />
        {touched.last && lastNameError && (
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
            ${touched.middle && middleNameError ? 'border-errorColor' : 'border-customGray1'}
          `}
          placeholder="Marie"
          placeholderTextColor="#8C8C8C"
          value={middleName}
          onChangeText={onChangeMiddleName}
          onBlur={() => setTouched((prev) => ({ ...prev, middle: true }))}
        />
        {touched.middle && middleNameError && (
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
            ${touched.first && firstNameError ? 'border-errorColor' : 'border-customGray1'}
          `}
          placeholder="Yuna"
          placeholderTextColor="#8C8C8C"
          value={firstName}
          onChangeText={onChangeFirstName}
          onBlur={() => setTouched((prev) => ({ ...prev, first: true }))}
        />
        {touched.first && firstNameError && (
          <Text className="mt-1 text-errorColor body-xxs-medium">{firstNameError}</Text>
        )}
      </View>

      {/* 공통 에러 메시지 */}
      {errorMessage && isValid && (
        <Text className="mt-2 text-errorColor body-xxs-medium">{errorMessage}</Text>
      )}
    </View>
  );
}
