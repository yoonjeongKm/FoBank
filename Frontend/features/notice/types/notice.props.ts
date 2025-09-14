import { TextInputProps } from 'react-native';
import { NoticeAttachment } from '@/features/notice/types/notice.model';
import { UseFormReturn } from 'react-hook-form';
import { SearchNoticeRequest } from '@/features/notice/types/notice.request.dto';

export interface SearchInputProps {
  onSubmitEditing?: () => void;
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
  methods: UseFormReturn<SearchNoticeRequest>;
}

export interface AttachmentCardProps {
  file: NoticeAttachment;
}

export interface NoticeDetailPageProps {
  id: number;
}
