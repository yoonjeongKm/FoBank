import type {
  NoticeDetailRequest,
  NoticeListRequest,
} from '@/features/notice/types/notice.request.dto';
import type {
  NoticeDetailResponse,
  NoticeListResponse,
} from '@/features/notice/types/notice.response.dto';
import axiosInstance from '@/features/shared/api/axiosInstance';

/** Get /api/notice?page=1&size=10&filter=visa 공지글 목록 조회 & 검색*/
export async function getNoticeList(params: NoticeListRequest) {
  const { data } = await axiosInstance.get<NoticeListResponse>('/api/notice', { params });
  return data.data;
}

/** Get /api/notice/{noticeId} 공지글 상세 조회 */
export async function getNoticeDetail(params: NoticeDetailRequest) {
  const { data } = await axiosInstance.get<NoticeDetailResponse>(`/api/notice/${params.noticeId}`);
  return data.data;
}
