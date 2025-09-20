import 'dayjs/locale/ko';

import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CardImage from '@/assets/png/mockCardImage.png';
import { cardTxntList } from '@/features/asset/api/cardBillList.mock';
import TransactionDetailModal from '@/features/asset/components/layout/TransactionDetailModal';
import { useCardHeaderNavigation } from '@/features/asset/hooks/useCardMonthNavigation';
import type { GetCardTransactionDetailResponse } from '@/features/asset/types/card/myCard.response.dto';
import Section from '@/features/shared/components/layout/section/Section';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import { groupByDate } from '@/features/shared/utils/groupByDate';
import SettingModal from '@/features/shared/components/layout/SettingModal';

interface MyCardDetailPageProps {
  id: string;
}

export default function MyCardDetailPage({ id }: MyCardDetailPageProps) {
  const [isTxDetailModalVisible, setIsTxDetailModalVisible] = useState(false);
  const [selectedTxDetail, setSelectedTxDetail] = useState<any>(null);

  const [isMenuModalVisible, setIsMenuModalVisible] = useState(false);

  const {} = useCardHeaderNavigation({
    onPressMenu: () => setIsMenuModalVisible(true),
  });

  const billList = cardTxntList;
  const groupedBills = groupByDate(billList);

  const closeMenuModal = () => setIsMenuModalVisible(false);
  const closeTxDetailModal = () => setIsTxDetailModalVisible(false);

  const handlePressItem = (tx: GetCardTransactionDetailResponse['data']) => {
    setSelectedTxDetail({
      cardTxntUniqueNo: tx.cardTxntUniqueNo,
      cardTxntBalance: tx.cardTxntBalance,
      cardTxntStatus: tx.cardTxntStatus,
      cardBillStatementsStatus: tx.cardBillStatementsStatus,
      cardTxntCreatedAt: tx.cardTxntCreatedAt,
      txntCtgNm: tx.txntCtgNm,
      merchant: tx.merchant,
    });
    setIsTxDetailModalVisible(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      {/* 카드 정보 */}
      <Section childrenClassName="flex flex-row justify-between px-4 pb-2">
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

      {/* 거래 상세 모달 */}
      <TransactionDetailModal
        isVisible={isTxDetailModalVisible}
        onClose={closeTxDetailModal}
        type="card"
        selectedTxDetail={selectedTxDetail}
      />

      <SettingModal isVisible={isMenuModalVisible} onClose={closeMenuModal} setTitle={'설정'}>
        <Pressable onPress={() => console.log(1)}>
          <View className={'pb-3'}>
            <Text>주 거래 카드 설정 하기</Text>
          </View>
        </Pressable>
        <Pressable onPress={() => console.log(3)}>
          <View className={'py-3'}>
            <Text>연결 해지하기</Text>
          </View>
        </Pressable>
      </SettingModal>
    </SafeAreaView>
  );
}
