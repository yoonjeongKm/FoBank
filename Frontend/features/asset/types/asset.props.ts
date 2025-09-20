import type { ReactNode } from 'react';
import type { TextInputProps } from 'react-native';

export interface AssetItemProps {
  img: ReactNode;
  title: string;
  acctBalance: string;
  className?: string;
}

export interface AliasEditInputFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing: () => void;
}
