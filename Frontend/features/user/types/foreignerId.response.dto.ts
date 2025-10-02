/**
 * 외국인등록증 인증 응답 DTO
 * - status : HTTP 상태 코드
 * - message : 처리 결과 메시지
 * - data : 인증 결과 값
 */
export interface ForeignerIdVerifyResponse {
  status: number;
  message: string;
  data: {
    success: boolean; // 요청 처리 성공 여부
    verified: boolean; // 등록증 인증 결과 (true/false)
    tempKey?: string; // (선택) 인증 성공 시 발급되는 임시 키
  };
}
