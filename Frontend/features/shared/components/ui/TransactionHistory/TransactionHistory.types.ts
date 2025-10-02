export interface CardTransactionItem {
  cardTxntUniqueNo: string;
  cardTxntBalance: string;
  cardTxntCreatedAt: string;
  ctgNmEn: string;
  mchtNm: string;
  mchtNmEn: string;

  // 선택적으로 존재할 수 있는 필드들 (API에서 안 줄 수 있음)
  cardTxntStatus?: boolean;
  cardBillStatementsStatus?: boolean;
}

export interface AccountTransactionItem {
  acctTxntUniqueNo: string;
  acctTxntType: string;
  acctTxntBalance: string;
  accountNo: string;
  txntCounterpartyAcctNo: string;
  txntCounterpartyNm: string;
  acctTxntCreatedAt: string;
  acctTxntMemo: string;
  txntCtgNm: string;
  balanceAfter?: string;
  displayName: string;
}

export type TransactionItem = CardTransactionItem | AccountTransactionItem;

export interface TransactionGroup<T extends TransactionItem = TransactionItem> {
  date: string;
  list: T[];
}

export interface TransactionHistoryProps<T extends TransactionItem = TransactionItem> {
  groupedBills: TransactionGroup<T>[];
  previousBalance?: number;
  type: 'card' | 'account';
  onPressItem?: (bill: T) => void;
}
