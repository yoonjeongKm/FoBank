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
    <SafeAreaView className="flex-1 bg-gray-50" edges={['bottom']}>
      <ScrollView className="p-4">
        {/* 카드 기본 정보 */}
        <View
          className="mb-6 rounded-3xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          <View className="flex flex-row items-center justify-between">
            {/* 카드 텍스트 정보 */}
            <View className="flex gap-2">
              <Text className="text-customGray1 body-md-regular">{data.cardNick}</Text>
              <Text className="text-gray-900 title-xl-bold">
                {(123456).toLocaleString('ko-KR')} KRW
              </Text>
              <Text className="text-customGray1 body-sm-regular">{data.cardNo}</Text>
            </View>

            {/* 카드 이미지 */}
            {data.cardPrdImgUrl ? (
              <Image
                source={data.cardPrdImgUrl}
                style={{ width: 70, height: 110, resizeMode: 'contain' }}
              />
            ) : (
              <View className="h-28 w-20 items-center justify-center rounded-lg bg-gray-200">
                <Text className="text-xs text-gray-400">No Image</Text>
              </View>
            )}
          </View>
        </View>

        {/* 거래 내역 */}
        <View
          className="mb-6 rounded-3xl bg-white p-4"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          <Text className="mb-4 text-lg font-bold text-gray-900">This Month's Card Spending</Text>
          <TransactionHistory
            groupedBills={groupedBills}
            type="card"
            onPressItem={handlePressItem}
          />
        </View>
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
        setTitle="Card Settings"
      >
        <Pressable onPress={() => setActiveModal('PRIMARY')}>
          <View className="pb-3">
            <Text>Set as Primary Card</Text>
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
            <Text>Link New Card</Text>
          </View>
        </Pressable>
        <Pressable onPress={() => setActiveModal('DELETE')}>
          <View className="py-3">
            <Text>Unlink Card</Text>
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
