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
