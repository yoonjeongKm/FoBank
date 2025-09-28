import axiosInstance from '@/features/shared/api/axiosInstance';
import publicAxios from '@/features/shared/api/publicAxios';
import type {
  AgreementResponse,
  UserAgreementResponse,
} from '@/features/user/types/agreement.response.dto';

import type { GetAgreementListRequest, UserAgreementRequest } from '../types/agreement.request.dto';

/**
 * 약관 목록 조회 API (공개 API, 토큰 불필요)
 * GET /api/agreements/search
 */
export async function getAgreementList(params?: GetAgreementListRequest) {
  // 토큰 헤더에 달지 않고 요청 보내기
  const { data } = await publicAxios.get<{
    status: number;
    message: string;
    data: AgreementResponse[];
  }>('/api/agreements/search', { params });

  return data.data; // AgreementResponse[]
}

/**
 * 사용자 약관 동의 등록 API
 * POST /api/agreements/user
 */
export async function saveUserAgreement(body: UserAgreementRequest) {
  const { data } = await axiosInstance.post<{
    status: number;
    message: string;
    data: UserAgreementResponse;
  }>('/api/agreements/user', body);

  return data.data; // UserAgreementResponse
}
