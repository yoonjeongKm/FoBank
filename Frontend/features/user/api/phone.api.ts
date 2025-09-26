import publicAxios from '@/features/shared/api/publicAxios';

import type { OtpSendRequest, OtpVerifyRequest } from '../types/phone.request.dto';
import type { OtpSendResponse, OtpVerifyResponse } from '../types/phone.response.dto';

/** POST /api/auth/otp/sms 인증번호 발송 */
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
