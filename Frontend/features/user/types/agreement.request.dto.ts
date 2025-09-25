/**
 * 약관 목록 조회 요청
 * - type: 조회할 약관 타입 (예: "SERVICE", "PRIVACY", "MARKETING")
 * - 선택적 파라미터 (없으면 전체 조회)
 */
export interface GetAgreementListRequest {
  type?: string;
}

/**
 * 사용자 약관 동의 등록 요청 DTO
 */
export interface UserAgreementRequest {
  agrmId: number; // 약관 ID
  isAgreed: boolean; // 동의 여부
}
