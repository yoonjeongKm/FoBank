import type { UseFormReturn } from 'react-hook-form';
import { useForm } from 'react-hook-form';

import type { NoticeListRequest } from '@/features/notice/types/notice.request.dto';


export function useNoticeForm(): UseFormReturn<NoticeListRequest> {
  return useForm<NoticeListRequest>({
    defaultValues: {
      keyword: '',
      ctgId: undefined,
    },
  });
}
