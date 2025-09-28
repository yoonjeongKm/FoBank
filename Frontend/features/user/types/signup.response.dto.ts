// 마스킹된 유저 정보 (UserMaskedDTO)
export interface UserMaskedResponse {
  email: string;
  phoneNo: string;
  fullNm: string;
  firstNm: string;
  middleNm: string | null;
  lastNm: string;
  preferredLang: string;
  isActive: boolean;
  anonymized: boolean;
  isLocked: boolean;
  primaryAcctId: number | null;
  primaryCardId: number | null;
}

// 회원가입 응답 (SignupResponseDTO)
export interface SignupResponse {
  status: number;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    expiredIn: number;
    user: UserMaskedResponse;
  };
}
