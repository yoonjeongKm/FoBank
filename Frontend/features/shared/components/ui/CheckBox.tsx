import React from 'react';
import { TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { CheckBoxProps } from '@/features/shared/type/check-interface';

export default function CheckBox({
  checked,
  onToggle,
  size = 30,
  activeColor = colors.primaryBlue1,
  inactiveColor = colors.customGray1,
}: CheckBoxProps) {
  return (
    <TouchableOpacity onPress={onToggle}>
      <FontAwesome name="check-circle" size={size} color={checked ? activeColor : inactiveColor} />
    </TouchableOpacity>
  );
}
