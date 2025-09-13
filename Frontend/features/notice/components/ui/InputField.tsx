import React, { ForwardedRef, forwardRef } from 'react';
import { TextInput, TextInputProps, View, Pressable } from 'react-native';
import { colors } from '@/constants/colors';
import { MaterialIcons } from '@expo/vector-icons';

interface InputFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void; // 추가
}

function InputField(props: InputFieldProps, ref?: ForwardedRef<TextInput>) {
  return (
    <View className="h-11 flex-row items-center justify-center rounded-xl border-2 border-backGroundColor2 px-3">
      <TextInput
        ref={ref}
        placeholderTextColor={colors.customGray1}
        className="flex-1 p-0 text-black body-md-regular"
        autoCapitalize="none"
        spellCheck={false}
        autoCorrect={false}
        returnKeyType="search" // 키패드에 검색 버튼 표시
        onSubmitEditing={props.onSubmitEditing} // 확인 버튼 눌렀을 때 실행
        {...props}
      />
      {props.value && props.value.length > 0 && (
        <Pressable onPress={() => props.onChangeText?.('')}>
          <MaterialIcons name="cancel" size={23} color={colors.customGray1} />
        </Pressable>
      )}
    </View>
  );
}

export default forwardRef(InputField);
