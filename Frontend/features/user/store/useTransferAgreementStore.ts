import { create } from 'zustand';
import type { AgreementItem } from '@/features/user/types/agreementList.model';

type TransferAgreementState = {
  agreements: AgreementItem[]; // 출금/이체 약관
  setAgreements: (agreements: AgreementItem[]) => void;
  toggleAgreement: (id: number, value: boolean) => void;
  toggleAllAgreements: (value: boolean) => void;
  reset: () => void;
};

export const useTransferAgreementStore = create<TransferAgreementState>((set) => ({
  agreements: [],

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

  reset: () => set({ agreements: [] }),
}));
