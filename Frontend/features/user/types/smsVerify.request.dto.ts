/**
 * ===============================
 *  SMS 인증번호 검증 요청 DTO
 * ===============================
 * 새로운 백엔드 API: POST /api/auth/sms/verify
 */
export interface SmsVerifyRequestDTO {
  phoneNo: string;           // 사용자 휴대폰 번호 (하이픈 없이, 예: "01012345678")
  verificationCode: string;  // 사용자가 입력한 6자리 인증번호 (예: "012345")
}
