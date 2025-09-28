import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef } from 'react';
import type { TextInput } from 'react-native';

import type { UseNoticeInputFocusProps } from '@/features/notice/types/notice.props';

export function useNoticeInputFocus({ methods }: UseNoticeInputFocusProps) {
  const isFocused = useIsFocused();
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (!isFocused) {
      methods.reset({ keyword: '' });
      inputRef.current?.blur();
    }
  }, [isFocused, methods]);

  return {
    inputRef,
  };
}
