import axiosInstance from '@/features/shared/utils/axios';
import {
  NoticeItem,
  SearchNoticeRequest,
  SearchNoticeResponse,
} from '@/features/notice/types/notice.dto';

export async function getSearchResult(params: SearchNoticeRequest): Promise<NoticeItem[]> {
  const { data } = await axiosInstance.get<SearchNoticeResponse>('/api/notice', {
    params,
  });

  return data.data;
}
