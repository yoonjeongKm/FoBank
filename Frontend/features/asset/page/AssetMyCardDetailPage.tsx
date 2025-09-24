import 'dayjs/locale/ko';

import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cardTxntList } from '@/features/asset/api/cardBillList.mock';
import { mockCardDetail } from '@/features/asset/api/cardDetail.mock';
import DeleteConfirmModal from '@/features/asset/components/layout/DeleteConfirmModal';
import SetPrimaryItemModal from '@/features/asset/components/layout/SetPrimaryItemModal';
import TransactionDetailModal from '@/features/asset/components/layout/TransactionDetailModal';
import { useCardHeaderNavigation } from '@/features/asset/hooks/useCardMonthNavigation';
import type { GetCardTransactionDetailResponse } from '@/features/asset/types/card/myCard.response.dto';
import Section from '@/features/shared/components/layout/section/Section';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import { groupByDate } from '@/features/shared/utils/groupByDate';

interface MyCardDetailPageProps {
  id: string;
}

// 열 수 있는 모달 종류
type ModalType = 'NONE' | 'SETTING' | 'DETAIL' | 'DELETE' | 'PRIMARY';

export default function MyCardDetailPage({ id }: MyCardDetailPageProps) {
  const [selectedTxDetail, setSelectedTxDetail] = useState<any>(null);
  const [activeModal, setActiveModal] = useState<ModalType>('NONE');

  useCardHeaderNavigation({
    onPressMenu: () => setActiveModal('SETTING'),
  });

  const billList = cardTxntList;
  const groupedBills = groupByDate(billList);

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
    setActiveModal('DETAIL');
  };

  const { data } = mockCardDetail;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      {/* 카드 기본 정보 */}
      <Section childrenClassName="flex flex-row justify-between px-4 pb-2 items-center">
        <View className="flex gap-1">
          <View className="flex flex-row items-center gap-1">
            <Text className="body-md-regular">{data.cardNick}</Text>
          </View>
          <Text className="title-xl-bold">(이번 달 결제 금액 출력)</Text>
          <Text className="body-sm-regular">{data.cardNo}</Text>
        </View>
        {data.cardPrdImgUrl && (
          <Image source={data.cardPrdImgUrl} style={{ width: 50, height: 80 }} />
        )}
      </Section>

      {/* 거래 내역 */}
      <ScrollView className="flex-1">
        <Section title="This Month's Card Spending" className="px-4 pt-4">
          <TransactionHistory
            groupedBills={groupedBills}
            type="card"
            onPressItem={handlePressItem}
          />
        </Section>
      </ScrollView>

      {/* 거래 상세 모달 */}
      <TransactionDetailModal
        isVisible={activeModal === 'DETAIL'}
        onClose={() => setActiveModal('NONE')}
        type="card"
        selectedTxDetail={selectedTxDetail}
      />

      {/* 설정 모달 */}
      <SettingModal
        isVisible={activeModal === 'SETTING'}
        onClose={() => setActiveModal('NONE')}
        setTitle="설정"
      >
        <Pressable onPress={() => setActiveModal('PRIMARY')}>
          <View className="pb-3">
            <Text>주 거래 카드 설정하기</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => {
            setActiveModal('NONE');
            router.push({
              pathname: '/payment/VerificationPage',
              params: {
                successRoute: '/asset/my-card-link/MyCardLinkPage',
                from: 'assets',
              },
            });
          }}
        >
          <View className="py-3">
            <Text>카드 연결하기</Text>
          </View>
        </Pressable>
        <Pressable onPress={() => setActiveModal('DELETE')}>
          <View className="py-3">
            <Text>카드 연결 해지하기</Text>
          </View>
        </Pressable>
      </SettingModal>

      {/* 해지 모달 */}
      <DeleteConfirmModal
        isVisible={activeModal === 'DELETE'}
        type="CARD"
        id={data.cardNo}
        name={data.cardNick}
        onClose={() => setActiveModal('NONE')}
      />

      {/* 주카드 설정 모달 */}
      <SetPrimaryItemModal
        isVisible={activeModal === 'PRIMARY'}
        type="CARD"
        currentPrimary={{
          acctNo: '9876-5432-1111-2222',
          nick: 'Travel Card',
        }}
        targetItem={{
          acctNo: data.cardNo,
          nick: data.cardNick,
        }}
        onClose={() => setActiveModal('NONE')}
        onConfirm={(cardNo) => {
          console.log('주카드 변경 완료:', cardNo);
          setActiveModal('NONE');
        }}
      />
    </SafeAreaView>
  );
}
