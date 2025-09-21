import { create } from 'zustand';
import type { UserInfo, SignupRequest } from '@/features/user/types/signup.request.dto';
import type { AgreementItem } from '@/features/user/types/agreementList.model';

type SignupState = {
  tempKey: string;
  user: Partial<UserInfo>;
  agreements: AgreementItem[]; // 회원가입 약관

  setTempKey: (key: string) => void;
  setUserField: <K extends keyof UserInfo>(field: K, value: UserInfo[K]) => void;
  setAgreements: (agreements: AgreementItem[]) => void;
  toggleAgreement: (id: number, value: boolean) => void;
  toggleAllAgreements: (value: boolean) => void;
  reset: () => void;
  buildRequest: () => SignupRequest | null;
};

export const useSignupStore = create<SignupState>((set, get) => ({
  tempKey: '',
  user: {},
  agreements: [],

  setTempKey: (key) => set({ tempKey: key }),

  setUserField: (field, value) =>
    set((state) => ({ user: { ...state.user, [field]: value } })),

  setAgreements: (agreements) => set({ agreements }),

  toggleAgreement: (id, value) =>
    set((state) => ({
      agreements: state.agreements.map((a) =>
        a.agrmId === id
          ? { ...a, isAgreed: value, agreedAt: value ? new Date().toISOString() : '' }
          : a,
      ),
    })),

  toggleAllAgreements: (value) =>
    set((state) => ({
      agreements: state.agreements.map((a) => ({
        ...a,
        isAgreed: value,
        agreedAt: value ? new Date().toISOString() : '',
      })),
    })),

  reset: () => set({ tempKey: '', user: {}, agreements: [] }),

  buildRequest: () => {
    const { tempKey, user, agreements } = get();
    if (
      !tempKey ||
      !user.email ||
      !user.firstNm ||
      !user.lastNm ||
      !user.arcNo ||
      !user.pinCode ||
      !user.preferredLang
    ) {
      return null;
    }
    return {
      tempKey,
      user: user as UserInfo,
      agreements,
    };
  },
}));
