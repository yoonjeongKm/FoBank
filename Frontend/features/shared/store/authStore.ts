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

  /** tempKey (휴대폰 인증 후 발급되는 키, 회원가입/로그인 최초 단계에서만 사용) */
  tempKey?: string; // ✅ string | undefined

  // 유저 정보 변경 메서드
  setAuth: (
    accessToken: string,
    refreshToken: string,
    expiredIn: number,
    user: User | null,
  ) => Promise<void>;

  /** 로그아웃 (토큰/유저/임시키 초기화) */
  clearAuth: () => Promise<void>;

  /** 휴대폰 인증 tempKey 저장 */
  setTempKey: (key: string) => void;

  /** 주계좌 ID 업데이트 */
  setPrimaryAccount: (accountId: number) => void;

  /** 주카드 ID 업데이트 */
  setPrimaryCard: (cardId: number) => void;

  /** 사용자 정보 업데이트 */
  setUserInfo: (userInfo: any) => void;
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
      tempKey: undefined,

      // 로그인 성공 시 상태 + AsyncStorage 저장
      setAuth: async (accessToken, refreshToken, expiredIn, user) => {
        const expiredAt = Date.now() + expiredIn * 1000;

        await AsyncStorage.setItem('accessToken', accessToken);
        await AsyncStorage.setItem('refreshToken', refreshToken);

        console.log('🔄 로그인 시 사용자 정보 저장:', {
          primaryAcctId: user?.primaryAcctId,
          primaryCardId: user?.primaryCardId
        });

        set({
          accessToken,
          refreshToken,
          expiredIn,
          expiredAt,
          user,
          isAuthenticated: true, // ✅ 로그인 완료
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
          tempKey: undefined,
        });
      },

      // tempKey 저장
      setTempKey: (key) => set({ tempKey: key }),

      // 주계좌 ID 업데이트
      setPrimaryAccount: (accountId) =>
        set((state) => {
          if (!state.user) return state;
          console.log('🔄 주계좌 ID 업데이트:', accountId);
          return {
            user: { ...state.user, primaryAcctId: accountId }
          };
        }),

      // 주카드 ID 업데이트  
      setPrimaryCard: (cardId) =>
        set((state) => {
          if (!state.user) return state;
          console.log('🔄 주카드 ID 업데이트:', cardId);
          return {
            user: { ...state.user, primaryCardId: cardId }
          };
        }),

      // 사용자 정보 업데이트
      setUserInfo: (userInfo) =>
        set((state) => {
          if (!state.user) return state;
          console.log('🔄 사용자 정보 업데이트:', userInfo);
          return {
            user: { ...state.user, ...userInfo }
          };
        }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // ✅ persisted state 복원 시 isAuthenticated 다시 계산
      partialize: (state) => {
        const persistedData = {
          accessToken: state.accessToken,
          refreshToken: state.refreshToken,
          expiredIn: state.expiredIn,
          expiredAt: state.expiredAt,
          user: state.user,
          isAuthenticated: !!state.accessToken && !!state.user, // 여기 핵심!
          tempKey: state.tempKey,
        };

        console.log('💾 AsyncStorage에 저장되는 데이터:', {
          primaryAcctId: state.user?.primaryAcctId,
          primaryCardId: state.user?.primaryCardId
        });

        return persistedData;
      },
    },
  ),
);
