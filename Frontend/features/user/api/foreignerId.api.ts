import axiosInstance from '@/features/shared/api/axiosInstance';
import publicAxios from '@/features/shared/api/publicAxios';

import type { ForeignerIdVerifyRequest } from '../types/foreignerId.request.dto';
import type { ForeignerIdVerifyResponse } from '../types/foreignerId.response.dto';
import type { ArcVerifyRequestDTO } from '../types/arcVerify.request.dto';
import type { ArcVerifyApiResponseDTO, ArcVerifyResponseDTO } from '../types/arcVerify.response.dto';

/** POST /api/arc/verify 외국인등록증 검증 (새로운 API) */
export async function verifyArc(body: ArcVerifyRequestDTO): Promise<ArcVerifyResponseDTO> {
  console.log('🔍 [verifyArc] 요청 데이터:', JSON.stringify(body, null, 2));
  
  const { data } = await publicAxios.post<ArcVerifyApiResponseDTO>('/api/arc/verify', body);
  
  console.log('🔍 [verifyArc] 응답 데이터:', JSON.stringify(data, null, 2));

  if (!data) {
    throw new Error('외국인등록증 검증 API 응답이 없습니다.');
  }

  // 404나 기타 에러 상태 처리
  if (data.status !== 200 || !data.data) {
    const message = data?.message || '외국인등록증 검증에 실패했습니다.';
    console.error('❌ [verifyArc] 검증 실패:', { 
      status: data.status,
      hasData: !!data, 
      hasDataField: !!data?.data, 
      message: data?.message
    });
    throw new Error(message);
  }

  console.log('✅ [verifyArc] 검증 성공:', data.data);
  return data.data;
}

/** POST /api/auth/foreigner-id 인증 요청 (기존 API - 호환용) */
export async function verifyForeignerId(body: ForeignerIdVerifyRequest) {
  const { data } = await axiosInstance.post<ForeignerIdVerifyResponse>(
    '/api/auth/foreigner-id',
    body,
  );
  return data;
}
