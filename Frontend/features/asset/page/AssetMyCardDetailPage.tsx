import 'dayjs/locale/ko';
import React, { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CardImage from '@/assets/png/mockCardImage.png';
import { cardTxntList } from '@/features/asset/api/cardBillList.mock';
import Section from '@/features/shared/components/layout/section/Section';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import { groupByDate } from '@/features/shared/utils/groupByDate';
import { useCardMonthNavigation } from '../hooks/useCardMonthNavigation';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';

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

  const handlePressItem = (tx: any) => {
    console.log('카드 거래번호:', tx.cardTxntUniqueNo); // 콘솔 출력

    // 가상 상세 데이터
    setSelectedTxDetail({
      title: '카드 거래 상세',
      category: tx.txntCtgNm,
      merchant: tx.mchtNm,
      balance: tx.cardTxntBalance,
      createdAt: tx.cardTxntCreatedAt,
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
            onPressItem={handlePressItem} // 아이템 클릭 시 처리
          />
        </Section>
      </ScrollView>

      {/* 거래 상세 모달 */}
      <ModalBottom isVisible={isModalVisible} onClose={closeModal} title="카드 거래 상세">
        {selectedTxDetail ? (
          <View className="flex flex-col gap-2 p-4">
            <Text className="title-md-bold">{selectedTxDetail.merchant}</Text>
            <Text>카테고리: {selectedTxDetail.category}</Text>
            <Text>금액: {Number(selectedTxDetail.balance).toLocaleString()} KRW</Text>
            <Text>일시: {selectedTxDetail.createdAt}</Text>
          </View>
        ) : (
          <Text className="p-4 text-gray-500">데이터 없음</Text>
        )}
      </ModalBottom>
    </SafeAreaView>
  );
}
