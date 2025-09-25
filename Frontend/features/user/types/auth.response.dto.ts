import type { UserMaskedResponse } from '@/features/user/types/signup.response.dto';

/** ============================
 *  로그인 응답 DTO
 *  - PIN 인증만 성공 시 → 토큰 null
 *  - 토큰 발급 성공 시 → 토큰 & user 포함
 *  ============================
 */
export interface PinLoginResponse {
  status: number;
  message: string;
  data: {
    accessToken: string | null;
    refreshToken: string | null;
    expiredIn: number | null;
    user: UserMaskedResponse | null; // 명시적으로 null 허용
    failCount?: number; // 실패 횟수 (옵션)
  };
}
