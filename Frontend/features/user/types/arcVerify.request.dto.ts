/**
 * ===============================
 *  외국인등록증 검증 요청 DTO
 * ===============================
 * 새로운 백엔드 API: POST /api/arc/verify
 */
export interface ArcVerifyRequestDTO {
  arcNm: string;           // 외국인등록증 이름 (예: "MCCARTHY LUCAS E-LLIOT")
  arcNo: string;           // 외국인등록증 번호 (암호화된 값, 예: "010516580965")
  arcIssueDate: string;    // 외국인등록증 발급일 (YYYY-MM-DD 형식, 예: "2024-05-28")
  arcSerialNo?: string;    // 외국인등록증 일련번호 (선택적, null 허용)
}
