import axiosInstance from '@/features/shared/api/axiosInstance';
import type { OtpSendRequest, OtpVerifyRequest } from '../types/phone.request.dto';
import type { OtpSendResponse, OtpVerifyResponse } from '../types/phone.response.dto';

// /** POST /api/auth/otp/sms 인증번호 발송 */
// // export async function sendOtpSms(body: OtpSendRequest) {
// //   const { data } = await axiosInstance.post<OtpSendResponse>('/api/auth/otp/sms', body);
// //   return data;
// // }
// //
// // /** POST /api/auth/otp/sms/verify 인증번호 검증 */
// // export async function verifyOtpSms(body: OtpVerifyRequest) {
// //   const { data } = await axiosInstance.post<OtpVerifyResponse>('/api/auth/otp/sms/verify', body);
// //   return data;
// // }

/**
 * POST /api/auth/otp/mock-verify
 * - 테스트용 휴대폰 인증 → tempKey 발급
 * @param phoneNo string (예: "01012345678")
 * @returns { tempKey: string }
 */
export async function mockVerify(phoneNo: string): Promise<{ tempKey: string }> {
  const { data } = await axiosInstance.post<{ tempKey: string }>(
    `/api/auth/otp/mock-verify?phoneNo=${phoneNo}`,
  );
  return data;
}
