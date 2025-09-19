import { useQuery } from '@tanstack/react-query';

import { getNoticeDetail, getNoticeList, getSearchResult } from '@/features/notice/api/notice.api';
import { NOTICE_QUERY_KEYS } from '@/features/notice/constants/noticeQueryKeys';
import type {
  NoticeDetailRequest,
  NoticeListRequest,
  SearchNoticeRequest,
} from '@/features/notice/types/notice.request.dto';
import type {
  NoticeDetailResponse,
  NoticeListResponse,
  SearchNoticeResponse,
} from '@/features/notice/types/notice.response.dto';

/** 공지 검색 */
export function useGetSearchList(params: SearchNoticeRequest) {
  return useQuery<SearchNoticeResponse['data']>({
    queryKey: [...NOTICE_QUERY_KEYS.SEARCH, params.keyword],
    queryFn: () => getSearchResult(params),
    enabled: Boolean(params.keyword),
  });
}

/** 공지 목록 */
export function useGetNoticeList(params: NoticeListRequest) {
  return useQuery<NoticeListResponse['data']>({
    queryKey: [...NOTICE_QUERY_KEYS.LIST, params],
    queryFn: () => getNoticeList(params),
  });
}

/** 공지 상세 */
export function useGetNoticeDetail(params: NoticeDetailRequest) {
  return useQuery<NoticeDetailResponse['data']>({
    queryKey: NOTICE_QUERY_KEYS.DETAIL(params.noticeId),
    queryFn: () => getNoticeDetail(params),
    enabled: Boolean(params.noticeId),
  });
}
