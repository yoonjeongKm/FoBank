import React, { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { useSignupStore } from '@/features/user/store/useSignupStore';

interface NameFormInputProps {
  onValidityChange?: (isValid: boolean) => void; // 부모로 유효성 전달
  required?: boolean;
  errorMessage?: string;
  isEditMode?: boolean; // 편집 모드 여부
}

export default function NameFormInput({
  onValidityChange,
  required = false,
  errorMessage,
  isEditMode = false,
}: NameFormInputProps) {
  const { user, setUserField } = useSignupStore();

  const [touched, setTouched] = useState({
    last: false,
    middle: false,
    first: false,
  });

  // 입력값 store에서 가져오기
  const lastName = user.lastNm ?? '';
  const middleName = user.middleNm ?? '';
  const firstName = user.firstNm ?? '';

  const isEnglish = (value: string) => /^[a-zA-Z]*$/.test(value);

  const lastNameError =
    (required && !lastName.trim() && 'Last Name is required.') ||
    (!isEnglish(lastName) && 'Only English letters are allowed.');

  const firstNameError =
    (required && !firstName.trim() && 'First Name is required.') ||
    (!isEnglish(firstName) && 'Only English letters are allowed.');

  const middleNameError =
    middleName && !isEnglish(middleName) ? 'Only English letters are allowed.' : null;

  // 편집 모드와 회원가입 모드에 따른 유효성 체크
  const isValid = isEditMode 
    ? // 편집 모드: 각 필드에 에러가 없고, 최소 하나의 필드가 입력되어야 함
      !lastNameError && !firstNameError && !middleNameError && 
      (lastName.trim() || middleName.trim() || firstName.trim())
    : // 회원가입 모드: 기존 로직 (모든 필수 필드가 유효해야 함)
      !lastNameError && !firstNameError && !middleNameError;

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
          onChangeText={(text) => setUserField('lastNm', text)} // store 업데이트
          onBlur={() => setTouched((prev) => ({ ...prev, last: true }))}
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
          onChangeText={(text) => setUserField('middleNm', text)} // store 업데이트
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
          onChangeText={(text) => setUserField('firstNm', text)} // store 업데이트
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
