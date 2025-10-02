/**
 * ===============================
 *  SMS 인증번호 검증 응답 DTO
 * ===============================
 * 새로운 백엔드 API 응답 형식
 */
export interface SmsVerifyResponseDTO {
  phoneNo: string;    // 사용자 휴대폰 번호
  newUser: boolean;   // 신규 사용자 여부 (true = 신규, false = 기존)
  tempKey: string;    // 사용자 임시 키 (인증 완료 후 발급)
}

/**
 * API 응답 래퍼
 */
export interface SmsVerifyApiResponseDTO {
  status: number;                // 응답 상태 코드
  message: string;               // 응답 메시지
  data: SmsVerifyResponseDTO;    // 실제 응답 데이터
}
