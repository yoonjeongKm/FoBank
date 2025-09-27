/**
 * ===============================
 *  더미화된 사용자 정보 DTO
 * ===============================
 * 회원탈퇴 시 개인정보가 더미값으로 치환된 사용자 정보
 */
export interface UserMaskedDTO {
  userId: number;           // 사용자 ID
  email: string;            // 더미화된 이메일 (예: deleted_123@example.com)
  phoneNo: string;          // 더미화된 휴대폰 번호 (예: deleted_123)
  firstNm: string;          // 더미화된 이름 (예: "탈퇴")
  middleNm?: string | null; // 더미화된 중간 이름 (null)
  lastNm: string;           // 더미화된 성 (예: "회원")
  fullNm: string;           // 조합된 전체 이름 (예: "탈퇴 회원")
  isActive: boolean;        // 계정 활성화 상태 (false)
  anonymized: boolean;      // 익명화 처리 여부 (true)
  deletedAt: string;        // 탈퇴 일시 (ISO 8601 형식)
}
