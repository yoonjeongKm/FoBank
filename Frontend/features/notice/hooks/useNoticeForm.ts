import type { SearchNoticeRequest } from '@/features/notice/types/notice.dto';
import { useForm, UseFormReturn } from 'react-hook-form';

export function useNoticeForm(): UseFormReturn<SearchNoticeRequest> {
  return useForm<SearchNoticeRequest>({
    defaultValues: {
      keyword: '',
    },
  });
}
