import { TextInputProps } from 'react-native';
import { ReactNode } from 'react';

export interface SearchInputProps {
  onSubmitEditing?: () => void;
}

export interface InputFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
}

export interface NoticeCardProps {
  id: number;
  title: string;
  smrText: string;
  category: string;
  createdAt: string;
}
