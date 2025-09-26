import type { UserMaskedResponse } from './signup.response.dto';

/**
 * PIN 재설정 응답 DTO
 */
export interface ResetPinResponse {
  status: number;
  message: string;
  data: {
    /** 액세스 토큰 */
    accessToken: string;
    /** 리프레시 토큰 */
    refreshToken: string;
    /** 액세스 토큰 만료 시간 (초) */
    expiredIn: number;
    /** 사용자 정보 (마스킹된 DTO) */
    user: UserMaskedResponse;
  };
}
