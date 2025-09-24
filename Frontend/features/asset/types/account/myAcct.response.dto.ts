import {
  Accounts,
  AccountTransactionList,
  Bank,
} from '@/features/asset/types/account/myAcct.model';

/**
 * 내 계좌 목록 조회 응답 DTO
 * - totalBalance : 전체 계좌 집계 자산
 * - accounts : Accounts[] 계좌 목록
 */
export interface GetMyAccountListResponse {
  status: number;
  message: string;
  data: {
    totalBalance: number;
    accounts: Accounts[];
  };
}

/**
 * 내 계좌 정보 상세 응답 DTO
 * - acctNo : 계좌 번호
 * - bankNmEn : 은행 영어명
 * - acctNick : 계좌 별칭
 * - acctPrdNm : 계좌 상품명
 * - acctBalance : 계좌 잔고
 * - appliedInterRate : 적용 금리
 * - createdAt : 계좌 생성 날짜
 */
export interface GetMyAccountDetailResponse {
  status: number;
  message: string;
  data: {
    acctNo: string;
    acctNick: string | null;
    acctPrdNmEn: string;
    acctBalance: string;
    appliedInterRate: string;
    createdAt: string;
    bank: Bank;
  };
}

/**
 * 계좌 거래 목록 조회 응답 DTO
 * - page: 페이지
 * - size: 사이즈
 * - total: 총 목록 갯수
 * - acctNo: 계좌 번호
 * - bankNmEn: 은행 영어명
 * - acctNick: 계좌 별칭
 * - acctPrdNm: 계좌 상품명
 * - acctBalance: 계좌 잔고
 * - appliedInterRate: 적용 금리
 * - acctTxntList : 거래 목록 상세 정보 List
 */
export interface GetMyAccountTransactionListResponse {
  status: number;
  message: string;
  data: {
    page: number;
    size: number;
    total: number;
    accotNo: string;
    bankNmEn: string;
    acctNick: string;
    acctPrdNm: string;
    acctBalance: string;
    appliedInterRate: string;
    acctTxntList: AccountTransactionList[];
  };
}

/**
 * 계좌 거래 상세 조회 응답 DTO
 * - acctTxntUniqueNo: 계좌 거래 고유 번호
 * - acctTxntType: 거래 타입('DEPOSIT', 'WITHDRAWL', 'DEPOSIT_TRANSFER', 'WITHDRAWAL_TRANSFER)
 * - acctTxntBalance: 거래량
 * - txntCtgNm: 거래 카테고리명
 * - accountNo: 내 계좌 번호
 * - txntCounterpartyAcctNo: 거래 상대 계좌번호
 * - txntCounterpartyNm: 거래 상대명
 * - acctTxntCreatedAt: 거래 일시
 * - acctTxntMemo : 거래 메모
 */
export interface GetMyAccountTransactionDetailResponse {
  status: number;
  message: string;
  data: {
    acctTxntUniqueNo: string;
    acctTxntType: string;
    acctTxntBalance: string;
    txntCtgNm: string;
    accountNo: string;
    txntCounterpartyAcctNo: string;
    txntCounterpartyNm: string;
    acctTxntCreatedAt: string;
    acctTxntMemo: string;
  };
}

/**
 * 계좌 연결 해제 응답 DTO
 * - accountNo: 계좌번호
 * - acctIsConnected: 우리 서비스 연결 여부
 */
export interface DisconnectAccountResponse {
  status: number;
  message: string;
  data: {
    accountNo: string;
    acctIsConnected: boolean;
  };
}

/**
 * 계좌 별칭 수정 응답 DTO
 * - acctNo: 계좌번호
 * - acctNick: 계좌 별칭
 */
export interface AccountNickPatchResponse {
  status: number;
  message: string;
  data: {
    acctNo: string;
    acctNick: string;
  };
}

/**
 * 주계좌 변경
 */
export interface PrimaryAccountPatchResponse {
  status: number;
  message: string;
  data: {
    updatedAt: string;
    updatedFields: {
      acctId: number;
    };
  };
}

export interface AvailableAccountList {
  status: number;
  message: string;
  data: [
    {
      acctNo: string;
      acctPrdNmEn: string;
      bankLogoUrl: string;
    },
  ];
}

export interface LinkingAccountResponse {
  status: number;
  message: string;
  data: {
    registerUserAcctCnt: number;
  };
}
