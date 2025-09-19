import 'dayjs/locale/ko';

import dayjs from 'dayjs';
import React, { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CardImage from '@/assets/png/mockCardImage.png';
import { cardTxntList } from '@/features/asset/api/cardBillList.mock';
import type { GetCardTransactionDetailResponse } from '@/features/asset/types/card/myCard.response.dto';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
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
            onPressItem={handlePressItem} // 아이템 클릭 시 처리
          />
        </Section>
      </ScrollView>

      {/* 거래 상세 모달 */}
      {selectedTxDetail ? (
        <ModalBottom
          isVisible={isModalVisible}
          onClose={closeModal}
          title={selectedTxDetail.merchant[0].mchtNm} // ✅ merchant는 배열
        >
          <View className="mb-5 gap-3 px-2">
            {[
              {
                label: '거래 금액',
                value: `${Number(selectedTxDetail.cardTxntBalance).toLocaleString('ko-KR')} KRW`,
              },
              { label: '거래 상태', value: selectedTxDetail.cardTxntStatus ? '성공' : '실패' },
              {
                label: '명세서 반영',
                value: selectedTxDetail.cardBillStatementsStatus ? '완료' : '미반영',
              },
              { label: '거래 분류', value: selectedTxDetail.txntCtgNm },
              {
                label: '거래 일시',
                value: dayjs(selectedTxDetail.cardTxntCreatedAt).format('YYYY-MM-DD HH:mm:ss'),
              },
            ].map((item, index) => (
              <View key={index} className="flex flex-row justify-between py-1">
                <Text className="text-gray-600">{item.label}</Text>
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
