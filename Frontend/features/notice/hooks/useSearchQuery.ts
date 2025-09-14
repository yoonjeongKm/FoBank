import { useQuery } from '@tanstack/react-query';
import { getSearchResult } from '@/features/notice/api/notice.api';
import type { SearchNoticeRequest, NoticeItem } from '@/features/notice/types/notice.dto';
import { queryKeys } from '@/features/notice/constants/queryKeys';

function useGetSearch(params: SearchNoticeRequest) {
  return useQuery<NoticeItem[]>({
    queryKey: [queryKeys.NOTICE, queryKeys.NOTICE_SEARCH, params.keyword],
    queryFn: () => getSearchResult(params),
    enabled: Boolean(params.keyword), // keyword 있을 때만 요청
  });
}

export default useGetSearch;
