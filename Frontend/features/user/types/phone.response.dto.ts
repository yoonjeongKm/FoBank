/**
 * 인증번호 발송 응답 DTO
 * - status : HTTP 상태 코드
 * - message : 처리 결과 메시지
 * - data : null (추가 데이터 없음)
 */
export interface OtpSendResponse {
  status: number;
  message: string;
  data: null;
}

/**
 * 인증번호 확인 응답 DTO
 * - tempKey : Redis에 저장된 UUID 기반 임시 키
 * - isCorrect : 인증 여부
 * - isSignUp : 회원가입 여부
 */
export interface OtpVerifyResponse {
  tempKey: string;
  isCorrect: boolean;
  isSignUp: boolean;
}
