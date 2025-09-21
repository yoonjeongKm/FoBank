import type { AgreementItem } from '@/features/user/types/agreementList.model';

export const AGREEMENTS: AgreementItem[] = [
  {
    agrmId: 1,
    title: '서비스 이용약관',
    required: true,
    detail:
      '본 서비스 이용약관은 FoBank 서비스 이용과 관련하여 회원과 회사 간의 권리와 의무, 책임 사항 등을 규정합니다.\n\n주요 내용:\n1. 서비스 이용 목적\n2. 회원의 권리와 의무\n3. 회사의 권리와 의무\n4. 계약 해지 및 서비스 중단 등',
    isAgreed: false,
    agreedAt: '', // 동의 시 zustand에서 업데이트
  },
  {
    agrmId: 2,
    title: '개인정보 수집 및 이용 동의',
    required: true,
    detail:
      '회사는 서비스 제공을 위하여 최소한의 개인정보를 수집하며, 해당 정보는 관련 법령 및 개인정보 처리방침에 따라 안전하게 관리됩니다.\n\n수집 항목:\n- 이름, 이메일, 전화번호\n- 외국인 등록번호 또는 여권번호\n\n이용 목적:\n- 본인 확인 및 회원관리\n- 서비스 제공 및 맞춤형 컨텐츠 제공',
    isAgreed: false,
    agreedAt: '', // 동의 시 zustand에서 업데이트
  },
  {
    agrmId: 3,
    title: '개인정보 제3자 제공 동의',
    required: false,
    detail:
      '회사는 회원의 동의가 있는 경우에 한해 개인정보를 제휴사에 제공할 수 있습니다.\n\n제공 목적:\n- 금융 서비스 연계\n- 제휴 혜택 제공\n\n회원은 언제든지 동의를 철회할 수 있습니다.',
    isAgreed: false,
    agreedAt: '', // 동의 시 zustand에서 업데이트
  },
  {
    agrmId: 4,
    title: '마케팅 정보 수신 동의',
    required: false,
    detail:
      '회사는 이메일, 문자 메시지 등을 통해 이벤트 및 혜택 정보를 제공할 수 있습니다.\n\n회원은 언제든지 수신을 거부할 수 있습니다.',
    isAgreed: false,
    agreedAt: '', // 동의 시 zustand에서 업데이트
  },
];
