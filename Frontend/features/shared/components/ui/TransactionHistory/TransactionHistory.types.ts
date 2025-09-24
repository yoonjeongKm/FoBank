import type { merchant } from '@/features/asset/types/card/myCard.model';

export interface CardTransactionItem {
  cardTxntUniqueNo: string;
  cardTxntBalance: string;
  cardTxntStatus: boolean;
  cardBillStatementsStatus: boolean;
  cardTxntCreatedAt: string;
  txntCtgNm: string;
  merchant: merchant[];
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
