// src/store/authStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  readonly email: string;
  readonly phoneNo: string;
  readonly fullNm: string;
  readonly firstNm: string;
  readonly middleNm: string | null;
  readonly lastNm: string;
  readonly preferredLang: string;
  readonly isActive: boolean;
  readonly anonymized: boolean;
  readonly isLocked: boolean;
  readonly primaryAcctId: number | null;
  readonly primaryCardId: number | null;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  expiredIn: number | null;
  expiredAt: number | null;
  user: User | null; // ✅ null 허용
  isAuthenticated: boolean;

  /** 🆕 tempKey (휴대폰 인증 후 발급되는 키) */
  tempKey: string | null;

  // 상태 변경 메서드
  setAuth: (
    accessToken: string,
    refreshToken: string,
    expiredIn: number,
    user: User | null, // ✅ 수정: null 허용
  ) => void;
  clearAuth: () => void;

  /** 🆕 tempKey 저장 */
  setTempKey: (key: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      expiredIn: null,
      expiredAt: null,
      user: null,
      isAuthenticated: false,
      tempKey: null,

      setAuth: (accessToken, refreshToken, expiredIn, user) => {
        const expiredAt = Date.now() + expiredIn * 1000;
        set({
          accessToken,
          refreshToken,
          expiredIn,
          expiredAt,
          user, // ✅ user가 null이어도 허용됨
          isAuthenticated: true,
        });
      },

      clearAuth: () => {
        set({
          accessToken: null,
          refreshToken: null,
          expiredIn: null,
          expiredAt: null,
          user: null,
          isAuthenticated: false,
          tempKey: null,
        });
      },

      setTempKey: (key) => set({ tempKey: key }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        expiredIn: state.expiredIn,
        expiredAt: state.expiredAt,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        tempKey: state.tempKey,
      }),
    },
  ),
);
