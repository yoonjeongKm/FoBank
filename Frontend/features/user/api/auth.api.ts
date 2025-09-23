import axiosInstance from '@/features/shared/api/axiosInstance'; // 공통 axios 인스턴스 (요청/응답 인터셉터 포함)
import { useAuthStore } from '@/features/shared/store/authStore'; // 전역 인증 상태 관리 (Zustand)
import type { PinLoginRequest, SignupRequest } from '@/features/user/types/auth.request.dto'; // 요청 DTO 타입
import type { PinLoginResponse, SignupResponse } from '@/features/user/types/auth.response.dto';
import queryClient from '@/features/shared/providers/QueryProvider'; // 응답 DTO 타입

// ===============================
//  PIN 로그인 API
// ===============================
// - 백엔드 엔드포인트: POST /api/user/pin/login
// - body: PIN 코드, tempKey 등 로그인에 필요한 값
// - headers: (선택) 기존 AccessToken 있으면 함께 전송
export async function loginPin(body: PinLoginRequest, accessToken?: string) {
  const { data } = await axiosInstance.post<PinLoginResponse>('/api/user/login', body, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });

  const resData = data.data;

  // 응답에 토큰이 있을 때만 zustand 업데이트
  if (resData?.accessToken && resData?.refreshToken && typeof resData?.expiredIn === 'number') {
    await useAuthStore
      .getState()
      .setAuth(resData.accessToken, resData.refreshToken, resData.expiredIn, resData.user ?? null);
  }

  return data;
}

// ===============================
//  회원가입 API
// ===============================
// - 백엔드 엔드포인트: POST /api/user/signup
// - body: 회원가입에 필요한 사용자 정보
// - 응답: 토큰 + 유저 정보 (자동 로그인 처리)
export async function signup(body: SignupRequest) {
  const { data } = await axiosInstance.post<SignupResponse>('/api/user/signup', body);

  const { accessToken, refreshToken, expiredIn, user } = data.data;

  // Zustand 전역 상태 업데이트 (user 없으면 null 로 처리)
  await useAuthStore.getState().setAuth(accessToken, refreshToken, expiredIn, user ?? null);

  return data;
}

// ===============================
// 로그아웃 API
// ===============================
// - 백엔드 엔드포인트: POST /api/user/logout
// - header: Authorization: Bearer {accessToken}
export async function logout() {
  const { clearAuth } = useAuthStore.getState();

  try {
    const { data } = await axiosInstance.post('/api/user/logout'); // 헤더는 인터셉터가 넣음
    await clearAuth();
    queryClient.removeQueries();

    return data;
  } catch (err) {
    console.warn('서버 로그아웃 실패, 클라이언트만 초기화:', err);
    await clearAuth();
    queryClient.removeQueries();

    throw err;
  }
}
