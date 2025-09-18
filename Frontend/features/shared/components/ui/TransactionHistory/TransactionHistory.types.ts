/**
 * TransactionItem : 개별 거래내역 아이템
 * - 카드와 계좌 거래내역을 모두 지원
 *
 * Fields:
 * - cardTxntUniqueNo?: string;        카드 거래 고유번호
 * - cardTxntBalance?: string;         카드 거래 잔액 (거래 금액)
 * - cardBillStatementStatus?: string; 결제 상태
 * - cardTxntCreatedAt?: string;       카드 거래 생성일시
 * - txntCtgNm?: string;               거래 카테고리명
 * - mchtNm?: string;                  가맹점명
 * - mchtCtgNm?: string;               가맹점 카테고리명
 *
 * - acctTxntUniqueNo?: string;        계좌 거래 고유번호
 * - acctTxntType?: string;            계좌 거래 타입 (WITHDRAWAL, DEPOSIT 등)
 * - acctTxntBalance?: string;         계좌 거래 금액
 * - balanceAfter?: string;            거래 후 잔액
 * - txntCounterpartyAcct?: string;    상대방 계좌번호
 * - txntCounterpartyNm?: string;      상대방 이름
 * - acctTxntCreatedAt?: string;       계좌 거래 생성일시
 */
export interface TransactionItem {
  cardTxntUniqueNo?: string;
  cardTxntBalance?: string;
  cardBillStatementStatus?: string;
  cardTxntCreatedAt?: string;
  txntCtgNm?: string;
  mchtNm?: string;
  mchtCtgNm?: string;

  acctTxntUniqueNo?: string;
  acctTxntType?: string;
  acctTxntBalance?: string;
  balanceAfter?: string;
  txntCounterpartyAcct?: string;
  txntCounterpartyNm?: string;
  acctTxntCreatedAt?: string;
}

/**
 * TransactionGroup : 날짜별로 그룹화된 거래내역
 *
 * Fields:
 * - date: string;                 날짜 (YYYY-MM-DD 형식)
 * - list: TransactionItem[];      해당 날짜의 거래내역 리스트
 */
export interface TransactionGroup {
  date: string;
  list: TransactionItem[];
}

/**
 * TransactionHistoryProps : TransactionHistory 컴포넌트 Props
 *
 * Fields:
 * - groupedBills: TransactionGroup[];  날짜별 그룹화된 거래내역 데이터
 * - previousBalance?: number;          이전 잔액 (계좌 거래내역에서만 사용)
 * - type: 'card' | 'account';          거래내역 타입 ('card' 또는 'account')
 * - onPressItem?: (bill: TransactionItem) => void; 아이템 클릭 이벤트 핸들러
 */
export interface TransactionHistoryProps {
  groupedBills: TransactionGroup[];
  previousBalance?: number;
  type: 'card' | 'account';
  onPressItem?: (bill: TransactionItem) => void;
}
