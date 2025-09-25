import { ImageSourcePropType } from "react-native";

export type FinishParams = {
  acctTxntBalance?: string;
  toName?: string;
  toBankName?: string;
  toAcctNo?: string;
  fromBankCode?: string;
  fromAcctNo?: string;
  toBankCode?: string;
  acctHolder?: string;

  // 하단 정보
  fromAcctLabel?: string; // '내 국민 계좌' 등
  fromAcctLast4?: string; // '0464'
  memo?: string; // 받는 계좌 표시
  feeLabel?: string; // '면제' 등

  // 완료 후 이동 경로(선택)
  successRoute?: string;
};


export type CheckPageParams = {
  amount?: string;
  fromName?: string; // 필요하면 사용
  toBankName?: string;
  toAcctNo?: string;
  toLogo?: string; // 문자열 URI
  fromLogo?: string; // 문자열 URI
  fromAcctLabel?: string;
  fromAcctLast4?: string;
  toBankCode?: string;
  fromBankCode?: string;
  fromAcctNo?: string;
};

export type TransferAccountItem = {
  id: string;
  bankLogoUrl?: string | ImageSourcePropType;
  bankName?: string;
  acctNick: string;
  acctNo: string;
  logoSize?: number;
  bankCode: string;
};

export type BankItem = {
  id: string;
  name:string;
  logo?: string | ImageSourcePropType;   // URL 또는 require(...)
  code:string;
};

export type BankChooseModalProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;                         // 기본: '금융기관 선택'
  data: BankItem[];                       // ✅ 호출부에서 주입
  onSelect?: (bank: BankItem) => void;    // 한 항목 눌렀을 때
  selectedId?: string;                    // 선택 표시(옵션)
  numColumns?: number;                    // 기본 3
  snapPoints?: string[];                  // 기본 ['75%']
  emptyText?: string;                     // 기본 'No banks'
};



export type AccountInputBank = {
  id: string;
  name: string;
  code: string; // 은행 코드까지 들고 가기
  logo?: string | ImageSourcePropType;
};

export type AccountInputModalProps = {
  visible: boolean;
  onClose: () => void;
  bank: AccountInputBank; // 상단에 표시할 은행
  onConfirm: (payload: {
    bank: AccountInputBank;
    accountNo: string;
  }) => void; // 확인 시 결과 전달
  onChangeBank?: () => void; // 은행 변경(체인지) 눌렀을 때
  snapPoints?: string[];
  initialValue?: string;
};