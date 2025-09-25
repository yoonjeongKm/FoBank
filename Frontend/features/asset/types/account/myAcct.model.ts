/**
 * Bank : 은행
 * - bankNmEn : 은행 영어명
 * - bankLogoUrl : 은행 로고 이미지 주소
 */
export interface Bank {
  bankNmEn: string;
  bankCode: string;
  bankLogoUrl: string | null;
}

/**
 * Accounts : 계좌
 * - acctNo : 계좌 번호
 * - acctNick : 계좌 별칭
 * - acctPrdNmEn : 계좌 상품 영문명
 * - acctBalance : 계좌 잔고
 */
export interface Accounts {
  acctId: number;
  acctNo: string;
  acctNick?: string | null; // <-- null 허용
  acctPrdNmEn: string;
  acctBalance: string;
  bank?: { bankNmEn: string; bankLogoUrl?: string };
  isPrimary?: boolean;
}

/**
 * AccountTransactionList: 계좌 거래 목록 값
 * - acctTxntUniqueNo: 거래 고유번호
 * - acctTxntType: 거래 타입('DEPOSIT', 'WITHDRAWL', 'DEPOSIT_TRANSFER', 'WITHDRAWAL_TRANSFER)
 * - acctTxntBalance: 거래량
 * - balanceAfter: 거래 후 잔액
 * - txntCounterpartyAcct: 거래 상대 계좌번호
 * - txntCounterpartyNm: 거래 상대명
 * - acctTxntCreatedAt: 거래일자
 */
export interface AccountTransactionList {
  acctTxntUniqueNo: string;
  acctTxntType: string;
  acctTxntBalance: string;
  balanceAfter: string;
  txntCounterpartyAcct: string;
  txntCounterpartyNm: string;
  acctTxntCreatedAt: string;
}
