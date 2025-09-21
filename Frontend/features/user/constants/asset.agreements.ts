import type { AgreementItem } from '@/features/user/types/agreementList.model';

// 📌 자산 연결 단계 전용
export const ASSET_AGREEMENTS: AgreementItem[] = [
  {
    agrmId: 7,
    title: '자산(계좌/카드) 정보 조회 및 연동 동의',
    required: true,
    detail: '계좌/카드 정보를 통합 조회 및 연동...',
    isAgreed: false,
    agreedAt: '',
  },
  {
    agrmId: 8,
    title: '계좌 정보 조회 및 연동 동의',
    required: true,
    detail: '계좌번호, 잔액, 거래내역 등...',
    isAgreed: false,
    agreedAt: '',
  },
  {
    agrmId: 9,
    title: '카드 정보 조회 및 연동 동의',
    required: true,
    detail: '카드번호, 사용내역, 결제금액 등...',
    isAgreed: false,
    agreedAt: '',
  },
];
