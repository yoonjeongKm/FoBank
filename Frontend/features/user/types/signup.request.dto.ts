// 약관 동의 타입
export interface Agreement {
  agrmId: number; // 약관 ID
  isAgreed: boolean; // 동의 여부
  agreedAt: string; // 동의 시각 (ISO8601)
}

// 회원 기본 정보 타입
export interface UserInfo {
  email: string;
  phoneNo?: string; // 선택: OTP 인증 시 검증
  firstNm: string;
  middleNm?: string;
  lastNm: string;
  nationality?: string;
  arcNo: string;
  arcGender?: string;
  arcVisaType?: string;
  arcIssueDate: string;
  arcExpiryDate?: string;
  arcIssuingAuth?: string;
  arcSerialNo?: string;
  pinCode: string; // 서버에서 hash 처리됨
  preferredLang: string; // ISO 코드 (ko-KR, en-US, zh-CN)
  primaryAcctId?: number;
  primaryCardId?: number;
}

// 최종 회원가입 Request 타입
export interface SignupRequest {
  tempKey: string;
  user: UserInfo;
  agreements: Agreement[];
}
