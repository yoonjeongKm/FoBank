/** ============================
 *  서버에서 내려주는 UserMaskedDTO 타입
 *  ============================
 */
export interface UserMaskedDTO {
  email: string;
  phoneNo: string;
  fullNm: string;
  firstNm: string;
  middleNm: string;
  lastNm: string;
  preferredLang: string;
  isActive: boolean;
  anonymized: boolean;
  isLocked: boolean;
  primaryAcctId: number | null;
  primaryCardId: number | null;
}

/** ============================
 *  로그인 응답 DTO
 *  ============================
 */
export interface PinLoginResponse {
  status: number;
  message: string;
  data: {
    accessToken?: string;
    refreshToken?: string;
    expiredIn?: number;
    user?: UserMaskedDTO;
    failCount?: number; // 실패 시 반환
  };
}

/** ============================
 *  회원가입 응답 DTO
 *  ============================
 */
export interface SignupResponse {
  status: number;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    expiredIn: number;
    user: UserMaskedDTO;
  };
}
