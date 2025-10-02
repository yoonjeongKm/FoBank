import type { UserMaskedDTO } from './userMasked.dto';

/**
 * ===============================
 *  회원탈퇴 응답 DTO
 * ===============================
 * 회원탈퇴 완료 후 반환되는 정보
 */
export interface DeleteUserResponseDTO {
  deletedAt: string;        // 탈퇴 일시 (ISO 8601 형식)
  user: UserMaskedDTO;      // 더미화된 사용자 정보
}
