import 'dayjs/locale/ko';

import React, { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CardImage from '@/assets/png/mockCardImage.png';
import { cardTxntList } from '@/features/asset/api/cardBillList.mock';
import TransactionDetailModal from '@/features/asset/components/layout/TransactionDetailModal';
import type { GetCardTransactionDetailResponse } from '@/features/asset/types/card/myCard.response.dto';
import Section from '@/features/shared/components/layout/section/Section';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import { groupByDate } from '@/features/shared/utils/groupByDate';

import { useCardMonthNavigation } from '../hooks/useCardMonthNavigation';

interface MyCardDetailPageProps {
  id: string;
}

export default function MyCardDetailPage({ id }: MyCardDetailPageProps) {
  const { selectedMonth } = useCardMonthNavigation();
  const billList = cardTxntList;
  const groupedBills = groupByDate(billList);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedTxDetail, setSelectedTxDetail] = useState<any>(null);

  const closeModal = () => setIsModalVisible(false);

  const handlePressItem = (tx: GetCardTransactionDetailResponse['data']) => {
    console.log('카드 거래번호:', tx.cardTxntUniqueNo); // 콘솔 출력

    // 가상 상세 데이터
    setSelectedTxDetail({
      cardTxntUniqueNo: tx.cardTxntUniqueNo,
      cardTxntBalance: tx.cardTxntBalance,
      cardTxntStatus: tx.cardTxntStatus,
      cardBillStatementsStatus: tx.cardBillStatementsStatus,
      cardTxntCreatedAt: tx.cardTxntCreatedAt,
      txntCtgNm: tx.txntCtgNm,
      merchant: tx.merchant,
    });

    setIsModalVisible(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      {/* 카드 정보 */}
      <Section childrenClassName={'flex flex-row justify-between px-4 pb-2'}>
        <View>
          <Text className="body-md-regular">KB국민 nori 체크카드</Text>
          <Text className="title-xl-bold">528,060원</Text>
          <Text className="body-sm-regular">{id}</Text>
        </View>
        <Image source={CardImage} style={{ width: 50, height: 80 }} />
      </Section>

      {/* 거래 내역 */}
      <ScrollView className="flex-1">
        <Section title="이번 달 내역" className="px-4">
          <TransactionHistory
            groupedBills={groupedBills}
            type="card"
            onPressItem={handlePressItem}
          />
        </Section>
      </ScrollView>

      <TransactionDetailModal
        isVisible={isModalVisible}
        onClose={closeModal}
        type="card"
        selectedTxDetail={selectedTxDetail}
      />
    </SafeAreaView>
  );
}
