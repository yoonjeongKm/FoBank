/**
 * ===============================
 *  외국인등록증 검증 응답 DTO
 * ===============================
 * 새로운 백엔드 API 응답 형식
 */
export interface ArcVerifyResponseDTO {
  matched: boolean;        // 외국인등록증 진위여부 (true = 유효, false = 무효)
}

/**
 * API 응답 래퍼
 */
export interface ArcVerifyApiResponseDTO {
  status: number;                  // 응답 상태 코드
  message: string;                 // 응답 메시지
  data: ArcVerifyResponseDTO;      // 실제 응답 데이터
}
