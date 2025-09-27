/**
 * ===============================
 *  회원탈퇴 요청 DTO
 * ===============================
 * PIN 검증을 통한 회원탈퇴 요청
 */
export interface DeleteUserRequestDTO {
  pinCode: string;          // 사용자 PIN 코드 (검증용)
}
