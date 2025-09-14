import { useForm, UseFormReturn } from 'react-hook-form';
import { SearchNoticeRequest } from '@/features/notice/types/notice.request.dto';

export function useNoticeForm(): UseFormReturn<SearchNoticeRequest> {
  return useForm<SearchNoticeRequest>({
    defaultValues: {
      keyword: '',
    },
  });
}
