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
 * - status : HTTP 상태 코드
 * - message : 처리 결과 메시지
 * - data : 실제 응답 값
 */
export interface OtpVerifyResponse {
  status: number;
  message: string;
  data: {
    tempKey: string; // Redis에 저장된 UUID 기반 임시 키
    isCorrect: boolean; // 인증 여부
    isSignUp: boolean; // 회원가입 여부
  };
}
