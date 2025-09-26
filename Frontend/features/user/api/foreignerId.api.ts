import axiosInstance from '@/features/shared/api/axiosInstance';

import type { ForeignerIdVerifyRequest } from '../types/foreignerId.request.dto';
import type { ForeignerIdVerifyResponse } from '../types/foreignerId.response.dto';

/** POST /api/auth/foreigner-id 인증 요청 아직 api 경로 모름*/
export async function verifyForeignerId(body: ForeignerIdVerifyRequest) {
  const { data } = await axiosInstance.post<ForeignerIdVerifyResponse>(
    '/api/auth/foreigner-id',
    body,
  );
  return data;
}
