/**
 * 회원정보 수정 응답 DTO
 */
export interface UpdateUserResponseDTO {
  /** 수정 일시 */
  updatedAt: string;
  
  /** 변경된 항목들 (key-value 형태) */
  updatedFields: {
    phoneNo?: string;
    firstNm?: string;
    middleNm?: string;
    lastNm?: string;
    fullName?: string; // 이름 변경 시 조합된 전체 이름
    email?: string;
    preferredLang?: string;
    newPrimaryAccount?: {
      acctId: number;
    };
    newPrimaryCard?: {
      cardId: number;
    };
    [key: string]: any; // 기타 변경 가능한 필드들
  };
}
