import React, { ForwardedRef, forwardRef } from 'react';
import { TextInput, View, Pressable } from 'react-native';
import { colors } from '@/constants/colors';
import { MaterialIcons } from '@expo/vector-icons';
import { InputFieldProps } from '@/features/notice/types/notice.props';

function InputField(
  { value, onChangeText, onSubmitEditing, ...rest }: InputFieldProps,
  ref?: ForwardedRef<TextInput>,
) {
  return (
    <View className="h-11 flex-row items-center justify-center rounded-xl border-2 border-backGroundColor2 px-4">
      <TextInput
        ref={ref}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.customGray1}
        className="flex-1 p-0 text-black body-md-regular"
        autoCapitalize="none"
        spellCheck={false}
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={onSubmitEditing}
        {...rest}
      />
      {value && value.length > 0 && (
        <Pressable onPress={() => onChangeText?.('')}>
          <MaterialIcons name="cancel" size={23} color={colors.customGray1} />
        </Pressable>
      )}
    </View>
  );
}

export default forwardRef(InputField);
