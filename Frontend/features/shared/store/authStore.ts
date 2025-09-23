// src/store/authStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ===============================
// 🧑‍💻 User 타입 정의
// ===============================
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

// ===============================
// Auth 상태 정의
// ===============================
interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  expiredIn: number;
  expiredAt: number | null;
  user: User | null;
  isAuthenticated: boolean;

  /** tempKey (휴대폰 인증 후 발급되는 키) */
  tempKey: string | null;

  // 상태 변경 메서드
  setAuth: (
    accessToken: string,
    refreshToken: string,
    expiredIn: number,
    user: User | null,
  ) => Promise<void>; // async로 변경
  clearAuth: () => Promise<void>;

  /** 🆕 tempKey 저장 */
  setTempKey: (key: string) => void;
}

// ===============================
// Zustand Store 생성
// ===============================
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      expiredIn: 0,
      expiredAt: null,
      user: null,
      isAuthenticated: false,
      tempKey: null,

      // 로그인 성공 시 상태 + AsyncStorage 저장
      setAuth: async (accessToken, refreshToken, expiredIn, user) => {
        const expiredAt = Date.now() + expiredIn * 1000;

        await AsyncStorage.setItem('accessToken', accessToken);
        await AsyncStorage.setItem('refreshToken', refreshToken);

        set({
          accessToken,
          refreshToken,
          expiredIn,
          expiredAt,
          user,
          isAuthenticated: true,
        });
      },

      // 로그아웃 시 상태 + AsyncStorage 초기화
      clearAuth: async () => {
        await AsyncStorage.removeItem('accessToken');
        await AsyncStorage.removeItem('refreshToken');

        set({
          accessToken: null,
          refreshToken: null,
          expiredIn: 0,
          expiredAt: null,
          user: null,
          isAuthenticated: false,
          tempKey: null,
        });
      },

      // tempKey 저장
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
