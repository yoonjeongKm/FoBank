import React from 'react';
import { Pressable, Text, View } from 'react-native';

import IsError from '@/features/shared/components/ui/IsError';
import { formatDateTime } from '@/features/shared/utils/dateFormat';

import type {
  AccountTransactionItem,
  CardTransactionItem,
  TransactionHistoryProps,
  TransactionItem,
} from './TransactionHistory.types';

function TransactionHistory<T extends TransactionItem>({
  groupedBills,
  type,
  onPressItem,
}: TransactionHistoryProps<T>) {
  const getTransactionId = (bill: TransactionItem) => {
    return type === 'card'
      ? (bill as CardTransactionItem).cardTxntUniqueNo
      : (bill as AccountTransactionItem).acctTxntUniqueNo;
  };

  const getTransactionCreatedAt = (bill: TransactionItem) => {
    return type === 'card'
      ? (bill as CardTransactionItem).cardTxntCreatedAt
      : (bill as AccountTransactionItem).acctTxntCreatedAt;
  };

  const getTransactionBalance = (bill: TransactionItem): string | undefined => {
    return type === 'card'
      ? (bill as CardTransactionItem).cardTxntBalance
      : (bill as AccountTransactionItem).acctTxntBalance;
  };

  const getMerchantName = (bill: TransactionItem): string => {
    if (type === 'card') {
      const cardBill = bill as CardTransactionItem;
      return cardBill.mchtNm || '';
    }
    return (bill as AccountTransactionItem).displayName || '';
  };

  const getMerchantNameEn = (bill: TransactionItem): string => {
    if (type === 'card') {
      const cardBill = bill as CardTransactionItem;
      return cardBill.mchtNmEn || '';
    }
    return (bill as AccountTransactionItem).displayName || '';
  };

  // ✅ 입금 여부 체크 함수
  const isDeposit = (bill: AccountTransactionItem) => {
    return bill.acctTxntType === 'DEPOSIT' || bill.acctTxntType === 'DEPOSIT_TRANSFER';
  };

  // groupedBills가 비어있으면 에러 표시
  if (groupedBills.length === 0) {
    return <IsError content={'No transactions found.'} />;
  }

  return (
    <>
      {groupedBills.map((group, groupIdx) => (
        <View key={group.date} className="flex-1 flex-row">
          <View className="flex-1">
            {/* 날짜 표시 */}
            <View className="flex flex-row items-center">
              <View className="mr-2 items-center">
                <View
                  className={`w-[1.2px] flex-1 ${groupIdx === 0 ? 'bg-white' : 'bg-gray-300'}`}
                />
                <View className="h-3 w-3 rounded-full border-2 border-gray-400 bg-white" />
                {groupIdx !== groupedBills.length - 1 && (
                  <View className="w-[1.2px] flex-1 bg-gray-300" />
                )}
              </View>
              <Text className="title-md-bold text-gray-600">{formatDateTime(group.date).day}</Text>
            </View>

            {/* 거래내역 리스트 */}
            {group.list.map((bill, billIdx) => (
              <Pressable
                key={getTransactionId(bill)}
                className="mb-[3px] ml-[5.2px] flex-row"
                onPress={() => onPressItem?.(bill as T)}
              >
                {/* 세로줄 */}
                <View className="items-center">
                  {billIdx !== 0 && <View className="w-[1.4px] flex-1 bg-gray-300" />}
                  {billIdx !== group.list.length && (
                    <View className="w-[1.4px] flex-1 bg-gray-300" />
                  )}
                </View>

                {/* 거래 내역 내용 */}
                <View className="ml-2 flex-1 flex-row items-center justify-between px-2 py-2">
                  <View className={'flex-shrink'}>
                    <Text className="body-sm-medium">{getMerchantNameEn(bill)}</Text>
                    {type === 'account' ? (
                      <View></View>
                    ) : (
                      <Text className="text-customGray1 body-xs-regular">
                        ({getMerchantName(bill)})
                      </Text>
                    )}
                    <Text className="text-black body-xs-regular">
                      {formatDateTime(getTransactionCreatedAt(bill) || '').time}
                    </Text>
                  </View>

                  <View className={'flex items-end justify-end'}>
                    {/* ✅ 금액 표시 */}
                    <Text
                      className={`body-sm-medium ${
                        type === 'account' && isDeposit(bill as AccountTransactionItem)
                          ? 'text-primaryBlue1'
                          : 'text-black'
                      }`}
                    >
                      {type === 'account'
                        ? Number(getTransactionBalance(bill) ?? 0).toLocaleString('ko-KR')
                        : Number(-(getTransactionBalance(bill) ?? 0)).toLocaleString('ko-KR')}{' '}
                      KRW
                    </Text>

                    {/* 잔액 표시 */}
                    {type === 'account' && (bill as AccountTransactionItem).balanceAfter && (
                      <Text className="text-customGray1 body-xs-regular">
                        {Number((bill as AccountTransactionItem).balanceAfter).toLocaleString(
                          'ko-KR',
                        )}{' '}
                        KRW
                      </Text>
                    )}
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </>
  );
}

export default TransactionHistory;
