/**
 * PIN 재설정 요청 DTO
 */
export interface ResetPinRequest {
  /** 사용자 전화번호 */
  phoneNo: string;
  /** 새로운 PIN (6자리) */
  newPinCode: string;
}
