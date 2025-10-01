import 'dayjs/locale/ko';

import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import DeleteConfirmModal from '@/features/asset/components/layout/DeleteConfirmModal';
import SetPrimaryItemModal from '@/features/asset/components/layout/SetPrimaryItemModal';
import TransactionDetailModal from '@/features/asset/components/layout/TransactionDetailModal';
import BankLogo from '@/features/asset/components/ui/BankLogo';
import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';
import { useCardHeaderNavigation } from '@/features/asset/hooks/useCardMonthNavigation';
import { useMyCardList, useMyCardTxAndDetail } from '@/features/asset/hooks/useCardQuery';
import type { GetMyCardListResponse } from '@/features/asset/types/card/myCard.response.dto';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import type {
  CardTransactionItem,
  TransactionGroup,
} from '@/features/shared/components/ui/TransactionHistory/TransactionHistory.types';
import queryClient from '@/features/shared/providers/QueryProvider';
import { useAuthStore } from '@/features/shared/store/authStore';
import { requirePinVerification } from '@/features/shared/utils/authRedirect';
import { groupByDate } from '@/features/shared/utils/groupByDate';

interface MyCardDetailPageProps {
  cardNo: string;
}

type ModalType = 'NONE' | 'SETTING' | 'DETAIL' | 'DELETE' | 'PRIMARY';

export default function MyCardDetailPage({ cardNo }: MyCardDetailPageProps) {
  const [selectedTxDetail, setSelectedTxDetail] = useState<any>(null);
  const [activeModal, setActiveModal] = useState<ModalType>('NONE');

  const mainCardId = useAuthStore.getState().user?.primaryCardId;
  const cachedCardList = queryClient.getQueryData<GetMyCardListResponse['data']>(
    ASSET_QUERY_KEYS.CARD.LIST,
  );

  // 주카드, 현재 카드 정보 가져오기
  const currentCard = useMyCardList({}).data?.cardList.find((card) => card.cardNo === cardNo);
  const mainCard = cachedCardList?.cardList.find((card) => card.cardId === mainCardId);

  const { selectedMonth } = useCardHeaderNavigation({
    onPressMenu: () => setActiveModal('SETTING'),
  });
  const startDate = selectedMonth.startOf('month').format('YYYYMMDD');
  const endDate = selectedMonth.endOf('month').format('YYYYMMDD');

  const { data, isLoading, isError } = useMyCardTxAndDetail(
    { cardNo },
    { cardNo, startDate, endDate },
  );
  const detailValue = data?.detail;
  const txList = data?.transactionList.cardTxntList ?? [];
  const totalBalance = data?.transactionList.totalCardTxntBalance ?? '0';

  const groupedBills: TransactionGroup<CardTransactionItem>[] = groupByDate(
    txList,
    'cardTxntCreatedAt',
  ).map((group) => ({
    date: group.date,
    list: group.list.map((item) => ({
      cardTxntUniqueNo: item.cardTxntUniqueNo,
      cardTxntBalance: item.cardTxntBalance,
      cardTxntCreatedAt: item.cardTxntCreatedAt,
      ctgNmEn: item.ctgNmEn,
      mchtNm: item.mchtNm,
      mchtNmEn: item.mchtNmEn,
      cardTxntStatus: false,
      cardBillStatementsStatus: false,
    })),
  }));

  const handlePressItem = (tx: CardTransactionItem) => {
    // Debug logs
    console.log('AssetMyCardDetailPage - handlePressItem tx:', tx);
    console.log('AssetMyCardDetailPage - tx.ctgNmEn:', tx.ctgNmEn);

    setSelectedTxDetail({
      cardNo: cardNo,
      cardTxntUniqueNo: tx.cardTxntUniqueNo,
      cardTxntBalance: tx.cardTxntBalance,
      cardTxntCreatedAt: tx.cardTxntCreatedAt,
      cardTxntStatus: tx.cardTxntStatus,
      cardBillStatementsStatus: tx.cardBillStatementsStatus,
      ctgNmEn: tx.ctgNmEn,
      mchtNm: tx.mchtNm,
    });
    setActiveModal('DETAIL');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['bottom']}>
      <ScrollView className="p-4">
        {/* Card Basic Info */}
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
          {isLoading ? (
            <IsLoading />
          ) : isError ? (
            <IsError content="Failed to load card details. Please try again." />
          ) : !detailValue ? (
            <IsError content="No card details available." />
          ) : (
            <>
              {/* Card Info Header */}
              <View className="flex flex-row items-center justify-between">
                <View className="flex gap-2">
                  <Text className="text-customGray1 body-md-regular">{detailValue.cardNick}</Text>
                  <Text className="text-gray-900 title-xl-bold">
                    - {Number(totalBalance).toLocaleString('en-US')} KRW
                  </Text>
                </View>

                {detailValue.cardPrdImgUrl ? (
                  <Image
                    source={{ uri: detailValue.cardPrdImgUrl }}
                    style={{ width: 70, height: 110, resizeMode: 'contain' }}
                  />
                ) : (
                  <View className="h-28 w-20 items-center justify-center rounded-lg bg-gray-200">
                    <Text className="text-xs text-gray-400">No Image</Text>
                  </View>
                )}
              </View>

              {/* Card Issuer Info */}
              {detailValue.cardIssuer && (
                <View className="flex flex-row">
                  <View className="mb-2 flex flex-row items-center gap-2">
                    {detailValue.cardIssuer.cardIssuerLogoUrl && (
                      <BankLogo
                        url={detailValue.cardIssuer.cardIssuerLogoUrl.toString()}
                        size={23}
                      />
                    )}
                    <Text className="font-medium text-gray-600">
                      {detailValue.cardIssuer.cardIssuerNmEn || 'Unknown Issuer'}
                    </Text>
                  </View>
                  <Text className="text-gray-600 body-sm-regular"> ({detailValue.cardNo})</Text>
                </View>
              )}

              {/* Card Benefits */}
              {detailValue.benefit && detailValue.benefit.length > 0 && (
                <View className="border-t border-gray-100 pt-4">
                  <Text className="mb-3 font-semibold text-gray-700">Card Benefits</Text>
                  <View className="flex flex-row flex-wrap gap-2">
                    {detailValue.benefit.map((benefit, index) => (
                      <View
                        key={index}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2"
                      >
                        <Text className="text-sm font-medium text-blue-800">
                          {benefit.benefitCtgNmEn || benefit.benefitCtgNm}
                        </Text>
                        <Text className="text-xs text-blue-600">{benefit.dscntRate}% Discount</Text>
                        {benefit.benefitDscrpt && (
                          <Text className="mt-1 text-xs text-blue-500">
                            {benefit.benefitDscrpt}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </>
          )}
        </View>

        {/* Transaction History */}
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
          <Text className="mb-4 text-lg font-bold text-gray-900">
            This Month&#39;s Card Spending
          </Text>

          {isLoading ? (
            <IsLoading />
          ) : isError ? (
            <IsError content="Failed to load transactions. Please try again." />
          ) : txList.length === 0 ? (
            <IsError content="No transactions this month." />
          ) : (
            <TransactionHistory
              groupedBills={groupedBills}
              type="card"
              onPressItem={handlePressItem}
            />
          )}
        </View>
      </ScrollView>

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        isVisible={activeModal === 'DETAIL'}
        onClose={() => setActiveModal('NONE')}
        type="card"
        selectedTxDetail={selectedTxDetail}
      />

      {/* Settings Modal */}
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
            requirePinVerification('/asset/my-account-link/MyAccountLinkPage');
          }}
        >
          <View className="py-3">
            <Text>Link New Card</Text>
          </View>
        </Pressable>
      </SettingModal>

      {/* Delete Modal */}
      <DeleteConfirmModal
        isVisible={activeModal === 'DELETE'}
        type="CARD"
        acctNo={detailValue?.cardNo || '0'}
        name={detailValue?.cardNick}
        onClose={() => setActiveModal('NONE')}
      />

      {/* Set Primary Card Modal */}
      <SetPrimaryItemModal
        isVisible={activeModal === 'PRIMARY'}
        type="CARD"
        cardId={currentCard?.cardId ?? -1}
        currentPrimary={{
          acctNo: mainCard?.cardNo || '',
          nick: mainCard?.cardNick || '',
        }}
        targetItem={{
          acctNo: detailValue?.cardNo || '',
          nick: detailValue?.cardNick || '',
        }}
        onClose={() => setActiveModal('NONE')}
        onConfirm={(cardId) => {
          console.log('Primary card updated:', cardId);
          setActiveModal('NONE');
        }}
      />
    </SafeAreaView>
  );
}
