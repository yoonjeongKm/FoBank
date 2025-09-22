/** ============================
 *  로그인 요청 DTO
 *  ============================
 */
export interface PinLoginRequest {
  /** 6자리 PIN */
  pinCode: string;

  /** 휴대폰 인증 성공 후 발급된 tempKey (최초 로그인 시 필수) */
  tempKey?: string;
}

/** ============================
 *  회원가입 요청 DTO
 *  ============================
 */
export interface SignupRequest {
  /** 휴대폰 인증 성공 후 발급된 tempKey */
  tempKey: string;

  /** 회원 기본 정보 */
  user: {
    email: string;
    phoneNo: string;
    firstNm: string;
    middleNm?: string;
    lastNm: string;
    nationality?: string;
    arcNo: string;
    arcGender?: string;
    arcVisaType?: string;
    arcIssueDate: string;  // yyyy-MM-dd
    arcExpiryDate?: string; // yyyy-MM-dd
    arcIssuingAuth?: string;
    pinCode: string;
    preferredLang: string;
    primaryAcctId?: number;
    primaryCardId?: number;
  };

  /** 약관 동의 내역 */
  agreements: {
    agrmId: number;
    isAgreed: boolean;
    agreedAt: string; // ISO DateTime
  }[];
}
