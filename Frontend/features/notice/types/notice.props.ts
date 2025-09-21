import type { UseFormReturn } from 'react-hook-form';
import type { TextInputProps } from 'react-native';

import type { Attachment } from '@/features/notice/types/notice.model';
import type { NoticeListRequest } from '@/features/notice/types/notice.request.dto';

export interface SearchInputProps {
  onSubmitEditing?: () => void;
  onClear?: () => void;
}

// 인풋 필드 컴포넌트 Props
export interface InputFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
}

// 공지 카드 컴포넌트 Props
export interface NoticeCardProps {
  id: number;
  title: string;
  smrText: string;
  category: string;
  createdAt: string;
}

export interface UseNoticeInputFocusProps {
  methods: UseFormReturn<NoticeListRequest>;
}

export interface AttachmentCardProps {
  file: Attachment;
}

export interface NoticeDetailPageProps {
  id: number;
}
