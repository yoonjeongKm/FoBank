// src/features/user/api/auth.api.ts

// ===============================
// 📌 공통 모듈 & 타입 import
// ===============================
import axiosInstance from '@/features/shared/api/axiosInstance'; // 공통 axios 인스턴스 (요청/응답 인터셉터 포함)
import { useAuthStore } from '@/features/shared/store/authStore'; // 전역 인증 상태 관리 (Zustand)
import type { PinLoginRequest, SignupRequest } from '@/features/user/types/auth.request.dto'; // 요청 DTO 타입
import type { PinLoginResponse, SignupResponse } from '@/features/user/types/auth.response.dto'; // 응답 DTO 타입

// ===============================
//  PIN 로그인 API
// ===============================
// - 백엔드 엔드포인트: POST /api/user/pin/login
// - body: PIN 코드, tempKey 등 로그인에 필요한 값
// - headers: (선택) 기존 AccessToken 있으면 함께 전송
export async function loginPin(body: PinLoginRequest, accessToken?: string) {
  // axiosInstance로 로그인 요청 실행
  const { data } = await axiosInstance.post<PinLoginResponse>(
    '/api/user/login', // 백엔드 로그인 API 경로
    body, // 요청 body
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` } // accessToken이 있으면 Authorization 헤더 추가
        : undefined, // 없으면 헤더 없음
    },
  );

  // 응답에서 토큰/유저 정보 추출 (로그인 실패 시 토큰이 없을 수 있음)
  const { accessToken: newAccessToken, refreshToken, expiredIn, user } = data.data;

  // 토큰이 모두 존재할 때만 전역 상태 업데이트 (undefined 방지)
  if (newAccessToken && refreshToken && typeof expiredIn === 'number') {
    useAuthStore.getState().setAuth(newAccessToken, refreshToken, expiredIn, user ?? null);
  }

  // 최종 응답 반환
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

  // 응답에서 토큰/유저 정보 추출
  const { accessToken, refreshToken, expiredIn, user } = data.data;

  // Zustand 전역 상태 업데이트 (user 없으면 null 로 처리)
  useAuthStore.getState().setAuth(accessToken, refreshToken, expiredIn, user);

  // 최종 응답 반환
  return data;
}
