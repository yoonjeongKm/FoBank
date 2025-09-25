/**
 * 임시 인증번호 발송 요청 DTO
 * - phoneNo : 사용자 휴대폰 번호 (예: 01012345678)
 */
export interface MockRequest {
  phoneNo: string;
}

/**
 * 인증번호 발송 요청 DTO
 * - phoneNo : 사용자 휴대폰 번호 (예: 01012345678)
 */
export interface OtpSendRequest {
  phoneNo: string;
}

/**
 * 인증번호 확인 요청 DTO
 * - phoneNo : 사용자 휴대폰 번호
 * - verificationCode : 인증번호 (6자리)
 */
export interface OtpVerifyRequest {
  phoneNo: string;
  verificationCode: string;
}
