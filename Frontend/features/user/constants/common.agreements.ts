import type { AgreementItem } from '@/features/user/types/agreementList.model';

// 📌 통합 동의 모달 (회원가입 초기)
export const COMMON_AGREEMENTS: AgreementItem[] = [
  {
    agrmId: 1,
    title: '서비스 이용약관',
    required: true,
    detail: '서비스 이용에 관한 권리/의무/책임 사항...',
    isAgreed: false,
    agreedAt: '',
  },
  {
    agrmId: 2,
    title: '개인정보 수집 및 이용 동의',
    required: true,
    detail: '개인정보 수집 및 이용 목적, 항목...',
    isAgreed: false,
    agreedAt: '',
  },
  {
    agrmId: 3,
    title: '개인정보 제3자 제공 동의',
    required: false,
    detail: '제휴사 제공 관련 설명...',
    isAgreed: false,
    agreedAt: '',
  },
  {
    agrmId: 4,
    title: '마케팅 정보 수신 동의',
    required: false,
    detail: '이벤트, 혜택 관련 알림...',
    isAgreed: false,
    agreedAt: '',
  },
];
