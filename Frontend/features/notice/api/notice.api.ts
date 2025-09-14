import axiosInstance from '@/features/shared/utils/axios';
import {
  NoticeDetailRequest,
  NoticeListRequest,
  SearchNoticeRequest,
} from '@/features/notice/types/notice.request.dto';
import { NoticeDetailItem, NoticeItem } from '@/features/notice/types/notice.model';
import {
  NoticeDetailResponse,
  NoticeListResponse,
  SearchNoticeResponse,
} from '@/features/notice/types/notice.response.dto';

// 공지사항 목록 조회 api
export async function getNoticeList(params: NoticeListRequest): Promise<NoticeItem[]> {
  const { data } = await axiosInstance.get<NoticeListResponse>('/api/notice', { params });

  return data.data.acctPrdList;
}

// 공지사항 검색 api
export async function getSearchResult(params: SearchNoticeRequest): Promise<NoticeItem[]> {
  const { data } = await axiosInstance.get<SearchNoticeResponse>('/api/notice', { params });

  return data.data;
}

// 공지사항 상세 페이지 api
export async function getNoticeDetail(params: NoticeDetailRequest): Promise<NoticeDetailItem[]> {
  const { data } = await axiosInstance.get<NoticeDetailResponse>('/api/notice', { params });
  return data.data;
}
