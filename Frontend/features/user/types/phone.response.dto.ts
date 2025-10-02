/**
 * 임시 인증번호 확인 응답 DTO
 * - status : HTTP 상태 코드
 * - message : 처리 결과 메시지
 * - data : 실제 응답 값
 */
export interface MockResponse {
  status: number;
  message: string;
  data: {
    tempKey: string; // 유저 전화번호 redis key값
  };
}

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
    phoneNo: string; // 전화번호
    correct: boolean; // 인증 성공 여부
    newUser: boolean; // 유저 회원가입 여부
    tempKey: string; // 유저 전화번호 redis key값
  };
}
