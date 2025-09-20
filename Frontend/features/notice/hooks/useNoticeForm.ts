import type { UseFormReturn } from 'react-hook-form';
import { useForm } from 'react-hook-form';

import type { SearchNoticeRequest } from '@/features/notice/types/notice.request.dto';

export function useNoticeForm(): UseFormReturn<SearchNoticeRequest> {
  return useForm<SearchNoticeRequest>({
    defaultValues: {
      keyword: '',
    },
  });
}
