/**
 * ===============================
 *  SMS 인증번호 전송 요청 DTO
 * ===============================
 * 새로운 백엔드 API: POST /api/auth/sms
 */
export interface SmsSendRequestDTO {
  phoneNo: string; // 사용자 휴대폰 번호 (하이픈 없이, 예: "01012345678")
}
