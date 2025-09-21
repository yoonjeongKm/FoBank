import type { AgreementItem } from '@/features/user/types/agreementList.model';

// 📌 금융이체(출금이체) 동의 추가
export const TRANSFER_AGREEMENTS: AgreementItem[] = [
  {
    agrmId: 10,
    title: '금융이체(출금이체) 동의',
    required: true,
    detail: `
본인은 FoBank 서비스 제공을 위하여 본인의 계좌에서
출금·이체가 이루어질 수 있음에 동의합니다.

1. 출금/이체 목적
  - 본인 명의 계좌 간 자산 이체 서비스
  - 자동이체(정기결제, 금융상품 납입 등)
  - 자산 관리, 결제 및 송금 서비스 제공

2. 수집·이용 항목
  - 계좌번호, 은행명, 거래 내역
  - 출금/이체 요청 금액 및 시각
  - 출금/이체 대상 계좌 정보

3. 보유 및 이용 기간
  - 서비스 이용 종료 시 또는 동의 철회 시까지
  - 법령상 의무 보관 기간 경과 후 즉시 파기

※ 귀하는 동의를 거부할 권리가 있으며, 거부 시 금융이체 서비스 이용이 제한됩니다.
    `,
    isAgreed: false,
    agreedAt: '',
  },
];
