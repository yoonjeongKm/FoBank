import { create } from 'zustand';

/**
 * 회원가입 단계에서 사용하는 전역 상태 Store
 * - 선택 언어, 이름, ARC(외국인 등록증) 정보, 약관 동의 상태 등을 관리
 * - 페이지 이동해도 유지됨
 */
interface SignupState {
  // ------------------- 유저 정보 -------------------
  user: {
    tempKey?: string; // 휴대폰 인증 후 발급되는 임시 키
    email?: string; // 이메일
    phoneNo?: string; // 전화번호
    firstNm?: string; // 이름
    middleNm?: string; // 중간 이름
    lastNm?: string; // 성
    fullNm?: string; // 풀네임 (조합용, optional)
    nationality?: string; // 국적 (예: KOR)
    arcNo?: string; // 외국인 등록번호
    arcSerialNo?: string; // ARC 일련번호
    arcGender?: string; // 성별 (M/F 등)
    arcVisaType?: string; // 비자 타입 (예: D-2)
    arcIssueDate?: string; // 발급일 ("YYYY-MM-DD")
    arcExpiryDate?: string; // 만료일 ("YYYY-MM-DD")
    arcIssuingAuth?: string; // 발급 기관
    pinCode?: string; // PIN 코드 (암호화 전 평문)
    preferredLang?: string; // 선호 언어 (ko-KR, en-US 등)
    primaryAcctId?: number; // 기본 계좌 ID
    primaryCardId?: number; // 기본 카드 ID
  };

  // ------------------- 약관 동의 -------------------
  agreements: {
    agrmId: number; // 약관 ID
    isAgreed: boolean; // 동의 여부
    agreedAt: string; // 동의 시각 (ISO8601)
  }[];

  /** 백엔드에서 가져온 약관 리스트를 초기 세팅 */
  setAgreements: (agreements: SignupState['agreements']) => void;

  /** 특정 약관 개별 동의/해제 */
  toggleAgreement: (id: number, value: boolean) => void;

  /** 전체 약관 동의/해제 */
  toggleAllAgreements: (value: boolean) => void;

  // ------------------- 유저 정보 업데이트 -------------------
  /** 유저 객체의 특정 필드를 key-value 방식으로 업데이트 */
  setUserField: <K extends keyof SignupState['user']>(
    key: K,
    value: SignupState['user'][K],
  ) => void;
}

/**
 * Zustand Store 생성
 * - 회원가입에서 필요한 데이터들을 저장/업데이트
 */
export const useSignupStore = create<SignupState>((set) => ({
  // 초기값
  user: {},

  agreements: [],

  // 약관 전체 세팅 (백엔드 조회 결과로)
  setAgreements: (agreements) => set({ agreements }),

  // 특정 약관만 업데이트
  toggleAgreement: (id, value) =>
    set((state) => ({
      agreements: state.agreements.map((a) => (a.agrmId === id ? { ...a, isAgreed: value } : a)),
    })),

  // 전체 약관 일괄 업데이트
  toggleAllAgreements: (value) =>
    set((state) => ({
      agreements: state.agreements.map((a) => ({ ...a, isAgreed: value })),
    })),

  // 유저 객체 필드 업데이트 (제네릭으로 타입 안전)
  setUserField: (key, value) =>
    set((state) => ({
      user: { ...state.user, [key]: value },
    })),
}));
