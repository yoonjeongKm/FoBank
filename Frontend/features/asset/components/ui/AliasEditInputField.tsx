import { MaterialIcons } from '@expo/vector-icons';
import React, { forwardRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { colors } from '@/constants/colors';
import type { AliasEditInputFieldProps } from '@/features/asset/types/asset.props';

/**
 * AliasEditInputField
 *
 * 계좌 별칭 수정 전용 Input 컴포넌트
 * - TextInput 기반
 * - 입력값이 있을 경우 clear(삭제) 버튼 제공
 *
 * @prop {string} value - 입력 값
 * @prop {(text: string) => void} onChangeText - 입력값 변경 핸들러
 * @prop {() => void} onSubmitEditing - 엔터/확인 시 실행되는 핸들러
 */
const AliasEditInputField = forwardRef<TextInput, AliasEditInputFieldProps>(
  ({ value, onChangeText, onSubmitEditing, ...rest }, ref) => {
    return (
      <View className="h-11 flex-row items-center justify-center rounded-xl border-2 border-backGroundColor2 px-4">
        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          placeholder="Enter an account alias"
          placeholderTextColor={colors.customGray1}
          className="flex-1 pb-2 text-start text-black body-md-regular"
          autoCapitalize="none"
          spellCheck={false}
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={onSubmitEditing}
          onFocus={() => onChangeText('')}
          {...rest}
        />
        {value && value.length > 0 && (
          <Pressable onPress={() => onChangeText('')}>
            <MaterialIcons name="cancel" size={23} color={colors.customGray1} />
          </Pressable>
        )}
      </View>
    );
  },
);

AliasEditInputField.displayName = 'AliasEditInputField';

export default AliasEditInputField;
