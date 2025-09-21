import type { AgreementItem } from '@/features/user/types/agreementList.model';

// 📌 본인확인 단계 전용
export const IDENTITY_AGREEMENTS: AgreementItem[] = [
  {
    agrmId: 5,
    title: '휴대폰 본인확인 서비스 동의',
    required: true,
    detail: '이름/생년월일/휴대폰번호를 본인확인 기관에 제공...',
    isAgreed: false,
    agreedAt: '',
  },
  {
    agrmId: 6,
    title: '외국인 등록증 인증 동의',
    required: true,
    detail: '외국인 등록번호(또는 여권번호)를 본인확인 기관에 제공...',
    isAgreed: false,
    agreedAt: '',
  },
];
