import { create } from 'zustand';
import type { UserInfo, SignupRequest } from '@/features/user/types/signup.request.dto';
import type { AgreementItem } from '@/features/user/types/agreementList.model';

// Zustand 스토어에서 관리할 상태와 액션 타입 정의
type SignupState = {
  tempKey: string; // 휴대폰 인증 후 발급되는 임시 키 (Redis에 저장됨)
  user: Partial<UserInfo>; // 회원가입 입력 중인 사용자 정보 (하나씩 채워나감 → Partial)
  agreements: AgreementItem[]; // 약관 동의 내역 (목업 데이터 → 실제 서버 전송)

  // 액션 (상태 변경 함수들)
  setTempKey: (key: string) => void; // tempKey 설정
  setUserField: <K extends keyof UserInfo>(field: K, value: UserInfo[K]) => void; // user 필드 업데이트
  setAgreements: (agreements: AgreementItem[]) => void; // 약관 목록 전체 설정
  toggleAgreement: (id: number, value: boolean) => void; // 특정 약관 동의 여부 토글
  toggleAllAgreements: (value: boolean) => void; // 모든 약관 동의/해제
  reset: () => void; // 상태 초기화
  buildRequest: () => SignupRequest | null; // 최종 API 요청 바디 생성
};

// zustand 스토어 생성
export const useSignupStore = create<SignupState>((set, get) => ({
  tempKey: '',
  user: {},
  agreements: [],

  // tempKey 업데이트
  setTempKey: (key) => set({ tempKey: key }),

  // user의 특정 필드 업데이트 (ex: email, firstNm 등)
  setUserField: (field, value) => set((state) => ({ user: { ...state.user, [field]: value } })),

  // 약관 목록 전체를 덮어씌움 (ex: 목업 데이터 세팅)
  setAgreements: (agreements) => set({ agreements }),

  // 특정 약관만 토글 (id 기준으로 찾아서 isAgreed/시간 갱신)
  toggleAgreement: (id, value) =>
    set((state) => ({
      agreements: state.agreements.map((a) =>
        a.agrmId === id
          ? { ...a, isAgreed: value, agreedAt: value ? new Date().toISOString() : '' }
          : a,
      ),
    })),

  // 모든 약관 동의/해제 (전체 순회하면서 isAgreed/시간 갱신)
  toggleAllAgreements: (value) =>
    set((state) => ({
      agreements: state.agreements.map((a) => ({
        ...a,
        isAgreed: value,
        agreedAt: value ? new Date().toISOString() : '',
      })),
    })),

  // 상태 초기화 (로그아웃, 회원가입 취소 시 활용)
  reset: () => set({ tempKey: '', user: {}, agreements: [] }),

  // 최종 API 요청 바디 생성
  // 필수값(user의 email, 이름, arcNo, pinCode, 언어 등)이 빠지면 null 반환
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
      user: user as UserInfo, // Partial → 필수값 채워졌다고 가정하고 캐스팅
      agreements,
    };
  },
}));
