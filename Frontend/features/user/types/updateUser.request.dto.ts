/**
 * 회원정보 수정 요청 DTO
 * - 요청 JSON에 포함된 항목만 업데이트됩니다
 * - nullable한 필드들은 선택적으로 포함 가능
 */
export interface UpdateUserRequestDTO {
  /** 새로운 휴대폰 번호 */
  phoneNo?: string;
  
  /** 이름 */
  firstNm?: string;
  
  /** 중간 이름 */
  middleNm?: string;
  
  /** 성 */
  lastNm?: string;
  
  /** 새로운 이메일 */
  email?: string;
  
  /** 서비스 언어 (ko-KR, en-US 등) */
  preferredLang?: string;
  
  /** 대표 계좌 ID */
  primaryAcctId?: number;
  
  /** 대표 카드 ID */
  primaryCardId?: number;
}
