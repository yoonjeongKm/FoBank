import publicAxios from '@/features/shared/api/publicAxios';

import type { OtpSendRequest, OtpVerifyRequest } from '../types/phone.request.dto';
import type { OtpSendResponse, OtpVerifyResponse } from '../types/phone.response.dto';
import type { SmsSendRequestDTO } from '../types/smsSend.request.dto';
import type { SmsSendResponseDTO } from '../types/smsSend.response.dto';
import type { SmsVerifyRequestDTO } from '../types/smsVerify.request.dto';
import type { SmsVerifyApiResponseDTO, SmsVerifyResponseDTO } from '../types/smsVerify.response.dto';

/** POST /api/auth/sms SMS 인증번호 발송 (새로운 API) */
export async function sendSms(body: SmsSendRequestDTO): Promise<SmsSendResponseDTO> {
  const { data } = await publicAxios.post<SmsSendResponseDTO>('/api/auth/otp/sms', body);

  if (!data) {
    throw new Error('SMS API 응답이 없습니다.');
  }

  // status가 200(성공)이 아니면 에러 처리
  if (data.status !== 200) {
    const message = data?.message || 'SMS 전송에 실패했습니다.';
    console.error('❌ SMS 전송 실패 - status:', data.status, 'message:', message);
    throw new Error(message);
  }

  console.log('✅ SMS 전송 성공 - status:', data.status);
  return data;
}

/** POST /api/auth/sms/verify SMS 인증번호 검증 (새로운 API) */
export async function verifySms(body: SmsVerifyRequestDTO): Promise<SmsVerifyResponseDTO> {
  const { data } = await publicAxios.post<SmsVerifyApiResponseDTO>('/api/auth/otp/sms/verify', body);

  if (!data || !data.data) {
    const message = data?.message || 'SMS 인증에 실패했습니다.';
    throw new Error(message);
  }

  return data.data;
}

/** POST /api/auth/otp/sms 인증번호 발송 (기존 API - 호환용) */
export async function sendOtpSms(body: OtpSendRequest) {
  const { data } = await publicAxios.post<OtpSendResponse>('/api/auth/otp/sms', body);
  return data;
}

/** POST /api/auth/otp/sms/verify 인증번호 검증 */
export async function verifyOtpSms(body: OtpVerifyRequest) {
  const { data } = await publicAxios.post<OtpVerifyResponse>('/api/auth/otp/sms/verify', body);
  return data;
}

/**
 * POST /api/auth/otp/mock-verify
 * - 테스트용 휴대폰 인증 → tempKey 발급
 * @param phoneNo string (예: "01012345678")
 * @returns { tempKey: string }
 */
export async function mockVerify(phoneNo: string) {
  try {
    console.log('📱 iOS 휴대폰 인증 요청:', { phoneNo });
    const { data } = await publicAxios.post<{
      data: any;
      tempKey: string;
    }>(`/api/auth/otp/mock-verify?phoneNo=${phoneNo}`);

    console.log('📱 iOS 휴대폰 인증 응답:', data);
    return data;
  } catch (error) {
    console.error('❌ iOS 휴대폰 인증 실패:', error);
    throw error;
  }
}
