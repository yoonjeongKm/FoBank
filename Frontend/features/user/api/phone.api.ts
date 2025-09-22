import axiosInstance from '@/features/shared/utils/axios';
import type { OtpSendRequest, OtpVerifyRequest } from '../types/phone.request.dto';
import type { OtpSendResponse, OtpVerifyResponse } from '../types/phone.response.dto';

/** POST /api/auth/otp/sms 인증번호 발송 */
export async function sendOtpSms(body: OtpSendRequest) {
  const { data } = await axiosInstance.post<OtpSendResponse>('/api/auth/otp/sms', body);
  return data;
}

/** POST /api/auth/otp/sms/verify 인증번호 검증 */
export async function verifyOtpSms(body: OtpVerifyRequest) {
  const { data } = await axiosInstance.post<OtpVerifyResponse>('/api/auth/otp/sms/verify', body);
  return data;
}
