import { useQuery } from '@tanstack/react-query';
import { getNoticeDetail, getNoticeList, getSearchResult } from '@/features/notice/api/notice.api';
import { queryKeys } from '@/features/notice/constants/queryKeys';
import {
  NoticeDetailRequest,
  NoticeListRequest,
  SearchNoticeRequest,
} from '@/features/notice/types/notice.request.dto';
import { NoticeDetailItem, NoticeItem } from '@/features/notice/types/notice.model';

export function useGetSearchList(params: SearchNoticeRequest) {
  return useQuery<NoticeItem[]>({
    queryKey: [queryKeys.NOTICE, queryKeys.NOTICE_SEARCH, params.keyword],
    queryFn: () => getSearchResult(params),
    enabled: Boolean(params.keyword),
  });
}

export function useGetNoticeList(params: NoticeListRequest) {
  return useQuery<NoticeItem[]>({
    queryKey: [queryKeys.NOTICE_GET_LIST, params],
    queryFn: () => getNoticeList(params),
  });
}

export function useGetNoticeDetail(params: NoticeDetailRequest) {
  return useQuery<NoticeDetailItem[]>({
    queryKey: [queryKeys.NOTICE_GET_DETAIL, params],
    queryFn: () => getNoticeDetail(params),
    enabled: Boolean(params.noticeId),
  });
}
