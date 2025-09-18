/**
 * 개별 거래내역 아이템 타입
 * 카드와 계좌 거래내역을 모두 지원
 */
export interface TransactionItem {
  // === 카드 거래내역 필드 ===
  /** 카드 거래 고유번호 */
  cardTxntUniqueNo?: string;
  /** 카드 거래 잔액 */
  cardTxntBalance?: string;
  /** 카드 거래 생성일시 */
  cardTxntCreatedAt?: string;
  /** 거래 카테고리명 */
  txntCtgNm?: string;
  /** 가맹점명 */
  mchtNm?: string;

  // === 계좌 거래내역 필드 ===
  /** 계좌 거래 고유번호 */
  acctTxntUniqueNo?: string;
  /** 계좌 거래 타입 (WITHDRAWAL, DEPOSIT 등) */
  acctTxntType?: string;
  /** 계좌 거래 잔액 */
  acctTxntBalance?: string;
  /** 거래 후 잔액 */
  balanceAfter?: string;
  /** 상대방 계좌번호 */
  txntCounterpartyAcct?: string;
  /** 상대방 이름 */
  txntCounterpartyNm?: string;
  /** 계좌 거래 생성일시 */
  acctTxntCreatedAt?: string;
}

/**
 * 날짜별로 그룹화된 거래내역 타입
 */
export interface TransactionGroup {
  /** 날짜 (YYYY-MM-DD 형식) */
  date: string;
  /** 해당 날짜의 거래내역 리스트 */
  list: TransactionItem[];
}

/**
 * TransactionHistory 컴포넌트의 Props 타입
 */
export interface TransactionHistoryProps {
  /** 날짜별로 그룹화된 거래내역 데이터 */
  groupedBills: TransactionGroup[];
  /** 이전 잔액 (계좌 거래내역에서만 사용) */
  previousBalance?: number;
  /** 거래내역 타입 ('card' 또는 'account') */
  type: 'card' | 'account';

  onPressItem?: (bill: TransactionItem) => void;
}
