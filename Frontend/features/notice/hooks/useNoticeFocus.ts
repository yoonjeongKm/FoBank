import { useEffect, useRef } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { TextInput } from 'react-native';
import { UseFormReturn } from 'react-hook-form';
import { SearchNoticeRequest } from '@/features/notice/types/notice.dto';

interface UseNoticeFocusProps {
  methods: UseFormReturn<SearchNoticeRequest>;
}

export function useNoticeFocus({ methods }: UseNoticeFocusProps) {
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
