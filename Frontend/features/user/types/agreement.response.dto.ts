/**
 * 약관 목록 조회 응답 DTO
 */
export interface AgreementResponse {
  agrmId: number;
  agrmCode: string;
  agrmType: string;
  agrmContent: string;
  isRequired: boolean;
}

/**
 * 사용자 약관 동의 응답 DTO
 */
export interface UserAgreementResponse {
  agrmId: number;
  isAgreed: boolean;
  agreedAt: string; // ISO 날짜 문자열
}
