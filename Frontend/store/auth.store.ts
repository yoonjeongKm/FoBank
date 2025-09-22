// src/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 서버에서 내려주는 UserMaskedDTO 타입 정의
//    - 백엔드 응답(JSON)과 동일하게 작성해야 타입스크립트에서 안전하게 사용 가능
interface User {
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

// Zustand 상태 정의
//    - 토큰, 만료시간, 사용자 정보, 로그인 여부 등을 저장
interface AuthState {
  accessToken: string | null;   // Access Token (JWT)
  refreshToken: string | null;  // Refresh Token (JWT)
  expiredIn: number | null;     // Access Token 만료 시간 (초 단위)
  user: User | null;            // 로그인한 사용자 정보
  isAuthenticated: boolean;     // 로그인 여부 플래그

  // 상태 변경 메서드 정의
  setAuth: (
    accessToken: string,
    refreshToken: string,
    expiredIn: number,
    user: User
  ) => void; // 로그인 성공 시 토큰 + 사용자 정보 저장
  clearAuth: () => void; // 로그아웃 시 모든 정보 초기화
}

// zustand 스토어 생성
// persist 미들웨어를 이용해서 localStorage/AsyncStorage에 자동 저장
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // 초기 상태값
      accessToken: null,
      refreshToken: null,
      expiredIn: null,
      user: null,
      isAuthenticated: false,

      // 로그인 시 상태 업데이트
      setAuth: (accessToken, refreshToken, expiredIn, user) =>
        set({
          accessToken,
          refreshToken,
          expiredIn,
          user,
          isAuthenticated: true, // 로그인 완료
        }),

      // 로그아웃 시 상태 초기화
      clearAuth: () =>
        set({
          accessToken: null,
          refreshToken: null,
          expiredIn: null,
          user: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'auth-storage',
      // 저장소 키 이름
      // 웹 환경: localStorage
      // RN(React Native) 환경: AsyncStorage
    }
  )
);