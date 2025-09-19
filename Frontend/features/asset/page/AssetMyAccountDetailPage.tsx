import 'dayjs/locale/ko';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { acctTxntList } from '@/features/asset/api/accountBillList.mock';
import Section from '@/features/shared/components/layout/section/Section';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import { groupByDate } from '@/features/shared/utils/groupByDate';
import { useCardMonthNavigation } from '../hooks/useCardMonthNavigation';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import dayjs from 'dayjs';

interface MyAccountDetailPageProps {
  id: string;
}

export default function MyAccountDetailPage({ id }: MyAccountDetailPageProps) {
  const { selectedMonth } = useCardMonthNavigation();
  const groupedBills = groupByDate(acctTxntList, 'acctTxntCreatedAt');

  const searchType = ['ALL', 'DEPOSIT', 'WITHDRAWAL'];
  const [selectedType, setSelectedType] = useState<string>(searchType[0]);
  const [isModalVisible, setIsModalVisible] = useState(false);

  // 선택된 거래 데이터 (가상 상세값)
  const [selectedTxDetail, setSelectedTxDetail] = useState<any>(null);

  const closeModal = () => setIsModalVisible(false);

  // 거래 클릭 시
  const handlePressItem = (tx: any) => {
    console.log('거래번호:', tx.acctTxntUniqueNo); // ✅ 거래 번호 출력

    // 선택된 거래 상세 mock 데이터와 동일한 구조로 세팅
    setSelectedTxDetail({
      acctTxntUniqueNo: tx.acctTxntUniqueNo,
      acctTxntType: tx.acctTxntType,
      acctTxntBalance: tx.acctTxntBalance,
      txntCtgNm: tx.txntCtgNm,
      accountNo: tx.accountNo,
      balanceAfter: tx.balanceAfter,
      txntCounterpartyAcct: tx.txntCounterpartyAcct ?? tx.txntCounterpartyAcctNo, // 둘 중 하나
      txntCounterpartyNm: tx.txntCounterpartyNm,
      acctTxntCreatedAt: tx.acctTxntCreatedAt,
    });

    setIsModalVisible(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      {/* 계좌 정보 */}
      <Section childrenClassName={'px-2 pb-2'}>
        <View className={'flex flex-row items-center justify-between'}>
          <View>
            <Text className="body-md-regular">직장인우대통장-저축예금</Text>
            <Text className="title-xl-bold">3,668,126 KRW</Text>
            <Text className="body-sm-regular">국민은행 {id}</Text>
          </View>
          <Pressable onPress={() => {}}>
            <View className={'rounded-md bg-primaryBlue1 px-4 py-3'}>
              <Text className={'text-white body-sm-medium'}>송금</Text>
            </View>
          </Pressable>
        </View>
        <View className={'mt-4 flex flex-row rounded-md bg-customGray3 px-4 py-3'}>
          <Text>금리</Text>
          <Text className={'ml-20'}>0.1%</Text>
        </View>
      </Section>

      {/* 거래 내역 */}
      <ScrollView className="flex-1">
        <View className={'ml-4 mt-4 flex-row gap-2'}>
          {searchType.map((type) => (
            <Pressable key={type} onPress={() => setSelectedType(type)}>
              <View
                className={`rounded-full px-4 py-2 ${
                  selectedType === type ? 'bg-primaryBlue1' : 'bg-customGray3'
                }`}
              >
                <Text className={selectedType === type ? 'text-white' : 'text-black'}>{type}</Text>
              </View>
            </Pressable>
          ))}
        </View>
        <Section title="" className="px-4">
          <TransactionHistory
            groupedBills={groupedBills}
            type="account"
            onPressItem={handlePressItem}
          />
        </Section>
      </ScrollView>

      {/* 거래 상세 모달 */}
      {selectedTxDetail ? (
        <ModalBottom
          isVisible={isModalVisible}
          onClose={closeModal}
          title={selectedTxDetail.txntCounterpartyNm}
        >
          <View className="mb-5 gap-3 px-2">
            {[
              {
                label: '거래 금액',
                value: `${Number(selectedTxDetail.acctTxntBalance).toLocaleString('ko-KR')} KRW`,
              },
              { label: '거래 구분', value: selectedTxDetail.acctTxntType },
              { label: '거래 분류', value: selectedTxDetail.txntCtgNm },
              {
                label: '거래 일시',
                value: dayjs(selectedTxDetail.acctTxntCreatedAt).format('YYYY-MM-DD'),
              },
              { label: '내 계좌 번호', value: selectedTxDetail.accountNo },
              { label: '상대 계좌 번호', value: selectedTxDetail.txntCounterpartyAcct },
            ].map((item, index) => (
              <View key={index} className="flex flex-row justify-between py-1">
                <Text className="text-gray-600">{`${item.label}`}</Text>
                <Text className="font-medium">{item.value}</Text>
              </View>
            ))}
          </View>
        </ModalBottom>
      ) : (
        <Text className="p-4 text-gray-500">데이터 없음</Text>
      )}
    </SafeAreaView>
  );
}
