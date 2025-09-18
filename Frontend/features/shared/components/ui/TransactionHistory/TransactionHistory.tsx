import React from 'react';
import { View, Text } from 'react-native';
import { TransactionHistoryProps, TransactionItem } from './TransactionHistory.types';
import { formatDateTime } from '@/features/shared/utils/dateFormat';

/**
 * 거래내역을 타임라인 형태로 표시하는 컴포넌트
 *
 * @example
 * // 카드 거래내역 사용 예시 (previousBalance 불필요)
 * <TransactionHistory
 *   groupedBills={cardGroupedBills}
 *   type="card"
 * />
 *
 * @example
 * // 계좌 거래내역 사용 예시 (previousBalance 사용)
 * <TransactionHistory
 *   groupedBills={accountGroupedBills}
 *   type="account"
 *   previousBalance={1000000}
 * />
 *
 * @example
 * // 카드 데이터 구조 예시
 * const cardGroupedBills = [
 *   {
 *     date: "2024-01-15",
 *     list: [
 *       {
 *         cardTxntUniqueNo: "33",
 *         cardTxntBalance: "30000",
 *         cardTxntCreatedAt: "2025-09-12 14:35:27",
 *         txntCtgNm: "주유",
 *         mchtNm: "ㅁㅁ주유소"
 *       }
 *     ]
 *   }
 * ];
 *
 * @example
 * // 계좌 데이터 구조 예시
 * const accountGroupedBills = [
 *   {
 *     date: "2024-01-15",
 *     list: [
 *       {
 *         acctTxntUniqueNo: "101",
 *         acctTxntType: "WITHDRAWAL",
 *         acctTxntBalance: "-50000",
 *         balanceAfter: "2400000",
 *         txntCounterpartyAcct: "12345678901234",
 *         txntCounterpartyNm: "전가배",
 *         acctTxntCreatedAt: "2025-09-03T20:34:00"
 *       }
 *     ]
 *   }
 * ];
 */
const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  groupedBills,
  previousBalance,
  type,
}) => {
  const getTransactionId = (bill: TransactionItem) => {
    return type === 'card' ? bill.cardTxntUniqueNo : bill.acctTxntUniqueNo;
  };

  const getTransactionCreatedAt = (bill: TransactionItem) => {
    return type === 'card' ? bill.cardTxntCreatedAt : bill.acctTxntCreatedAt;
  };

  const getTransactionBalance = (bill: TransactionItem): string | undefined => {
    return type === 'card' ? bill.cardTxntBalance : bill.acctTxntBalance;
  };

  const getMerchantName = (bill: TransactionItem): string => {
    if (type === 'card') {
      return bill.mchtNm || '';
    } else {
      // 계좌의 경우 상대방 이름을 사용
      return bill.txntCounterpartyNm || '';
    }
  };

  return (
    <>
      {groupedBills.map((group, groupIdx) => (
        <View key={group.date} className="flex-1 flex-row">
          {/* 날짜 띄워주는 뷰 */}
          <View className={'flex-1'}>
            <View className={'flex flex-row items-center'}>
              <View className=" mr-2 items-center">
                <View
                  className={`w-[1.4px] flex-1 ${groupIdx === 0 ? 'bg-white' : 'bg-gray-300'}`}
                />
                {/* 동그라미 */}
                <View className="h-3 w-3 rounded-full border-2 border-gray-400 bg-white" />
                {/* 아래쪽 선 */}
                {groupIdx !== groupedBills.length - 1 && (
                  <View className="w-[1.4px] flex-1 bg-gray-300" />
                )}
              </View>
              {/* 날짜 + 거래내역 */}
              <Text className="title-md-bold text-gray-600">{formatDateTime(group.date).day}</Text>
            </View>

            {/* 거래내역 리스트 */}
            {group.list.map((bill, billIdx) => (
              <View key={getTransactionId(bill)} className="mb-[3px] ml-[5.2px] flex-row">
                {/* 세로줄 */}
                <View className="items-center">
                  {/* 위쪽 연결선 */}
                  {billIdx !== 0 && <View className="w-[1.4px] flex-1 bg-gray-300" />}
                  {/* 아래쪽 연결선 */}
                  {billIdx !== group.list.length - 1 && (
                    <View className="w-[1.4px] flex-1 bg-gray-300" />
                  )}
                </View>

                {/* 거래 내역 */}
                <View className="ml-2 flex-1 flex-row items-center justify-between px-2 py-2">
                  <View>
                    <Text className="body-sm-medium">{getMerchantName(bill)}</Text>
                    <Text className="text-customGray1 body-xs-regular">
                      {formatDateTime(getTransactionCreatedAt(bill) || '').time}
                    </Text>
                  </View>
                  <View>
                    <Text className="body-sm-medium">
                      {Number(getTransactionBalance(bill) || 0).toLocaleString('ko-KR')} KRW
                    </Text>
                    {type === 'account' && bill.balanceAfter && (
                      <Text className="text-customGray1 body-xs-regular">
                        - {Number(bill.balanceAfter).toLocaleString('ko-KR')} KRW
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      ))}
    </>
  );
};

export default TransactionHistory;
