import axiosInstance from '@/features/shared/utils/axios';
import type { PinLoginRequest, SignupRequest } from '@/features/user/types/auth.request.dto';
import type { PinLoginResponse, SignupResponse } from '@/features/user/types/auth.response.dto';

/** POST /api/user/pin/login - PIN 로그인 */
export async function loginPin(body: PinLoginRequest, accessToken?: string) {
  const { data } = await axiosInstance.post<PinLoginResponse>(
    '/api/user/pin/login',
    body,
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
    }
  );
  return data;
}

/** POST /api/user/signup - 회원가입 */
export async function signup(body: SignupRequest) {
  const { data } = await axiosInstance.post<SignupResponse>(
    '/api/user/signup',
    body
  );
  return data;
}