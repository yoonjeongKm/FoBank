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
import axiosInstance from '@/features/shared/utils/axios';

/** Get /api/notice?page=1&size=10&filter=visa 공지글 목록 조회 */
export async function getNoticeList(params: NoticeListRequest) {
  const { data } = await axiosInstance.get<NoticeListResponse>('/api/notice', { params });
  return data.data;
}

/** Get /api/notice?keyword=검색어 공지글 검색 */
export async function getSearchResult(params: SearchNoticeRequest) {
  const { data } = await axiosInstance.get<SearchNoticeResponse>(`/api/notice/`, { params });
  return data.data;
}

/** Get /api/notice/{noticeId} 공지글 상세 조회 */
export async function getNoticeDetail(params: NoticeDetailRequest) {
  const { data } = await axiosInstance.get<NoticeDetailResponse>(`/api/notice/${params.noticeId}`);
  return data.data;
}
