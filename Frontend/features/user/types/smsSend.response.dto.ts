/**
 * ===============================
 *  SMS 인증번호 전송 응답 DTO
 * ===============================
 * 실제 백엔드 API 응답 형식:
 * { "status": 200, "message": "인증 문자가 성공적으로 발송되었습니다." }
 */
export interface SmsSendResponseDTO {
  status: number;    // 응답 상태 코드 (성공: 200)
  message: string;   // 응답 메시지
}
