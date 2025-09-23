import 'dayjs/locale/ko';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FoFoImage from '@/assets/png/FoFoQue.png';
import DeleteConfirmModal from '@/features/asset/components/layout/DeleteConfirmModal';
import EditAccountAliasModal from '@/features/asset/components/layout/EditAccountAliasModal';
import SetPrimaryItemModal from '@/features/asset/components/layout/SetPrimaryItemModal';
import TransactionDetailModal from '@/features/asset/components/layout/TransactionDetailModal';
import {
  useDeleteMyAccountNickname,
  useMyAccountTxAndDetail,
} from '@/features/asset/hooks/useAccountQuery';
import Section from '@/features/shared/components/layout/section/Section';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import { groupByDate } from '@/features/shared/utils/groupByDate';

import { useCardHeaderNavigation } from '../hooks/useCardMonthNavigation';

interface MyAccountDetailPageProps {
  acctNo: string;
}

type ModalType = 'NONE' | 'SETTING' | 'ALIAS' | 'DETAIL' | 'DELETE' | 'PRIMARY';

export default function MyAccountDetailPage({ acctNo }: MyAccountDetailPageProps) {
  const [type, setType] = useState<string>('ALL');
  const [selectedTxDetail, setSelectedTxDetail] = useState<any>(null);
  const [activeModal, setActiveModal] = useState<ModalType>('NONE');

  const { selectedMonth } = useCardHeaderNavigation({
    onPressMenu: () => setActiveModal('SETTING'),
  });

  const startDate = selectedMonth.startOf('month').format('YYYYMMDD');
  const endDate = selectedMonth.endOf('month').format('YYYYMMDD');

  const { data, isLoading, isError } = useMyAccountTxAndDetail(
    { acctNo },
    { acctNo, startDate, endDate, type },
  );

  const detailValue = data?.detail;
  const txList = data?.transactionList.acctTxntList ?? [];
  const groupedBills = groupByDate(txList, 'acctTxntCreatedAt');

  const deleteMyAccountNicknameMutation = useDeleteMyAccountNickname();

  // =============================
  // 분기 처리
  // =============================
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#007AFF" />
        <Text className="mt-4 text-customGray1">Loading account information...</Text>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
        <Text className="mt-4 text-red-500">Failed to load account information.</Text>
      </SafeAreaView>
    );
  }

  if (!detailValue) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
        <Text className="mt-4 text-customGray1">No account information available.</Text>
      </SafeAreaView>
    );
  }

  // =============================
  // 거래 클릭 시 상세 데이터 세팅
  // =============================
  const handlePressItem = (tx: any) => {
    setSelectedTxDetail({
      acctTxntUniqueNo: tx.acctTxntUniqueNo,
      acctTxntType: tx.acctTxntType,
      acctTxntBalance: tx.acctTxntBalance,
      txntCtgNm: tx.txntCtgNm,
      accountNo: tx.accountNo,
      balanceAfter: tx.balanceAfter,
      txntCounterpartyAcct: tx.txntCounterpartyAcct ?? tx.txntCounterpartyAcctNo,
      txntCounterpartyNm: tx.txntCounterpartyNm,
      acctTxntCreatedAt: tx.acctTxntCreatedAt,
    });
    setActiveModal('DETAIL');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      {/* 계좌 기본 정보 */}
      <Section childrenClassName="px-2 pb-2">
        <View className="flex flex-row items-center justify-between">
          <View>
            <View className="flex flex-row items-center gap-1">
              <Text className="body-md-regular">
                {detailValue.acctNick ?? detailValue.acctPrdNmEn}
              </Text>
              <Pressable onPress={() => setActiveModal('ALIAS')}>
                <Ionicons name="create-outline" size={22} />
              </Pressable>
            </View>
            <Text className="title-xl-bold">
              {Number(detailValue.acctBalance).toLocaleString()} KRW
            </Text>
            <Text className="body-sm-regular">
              {detailValue.bank.bankNmEn} {detailValue.acctNo}
            </Text>
          </View>
          <Pressable onPress={() => {}}>
            <View className="rounded-md bg-primaryBlue1 px-4 py-3">
              <Text className="text-white body-sm-medium">송금</Text>
            </View>
          </Pressable>
        </View>
        <View className="mt-4 flex flex-row rounded-md bg-customGray3 px-4 py-3">
          <Text>금리</Text>
          <Text className="ml-20">{detailValue.appliedInterRate}%</Text>
        </View>
      </Section>

      {/* 거래 내역 */}
      <ScrollView className="flex-1">
        <View className="ml-4 mt-4 flex-row gap-2">
          {['ALL', 'DEPOSIT', 'WITHDRAWAL'].map((t) => (
            <Pressable key={t} onPress={() => setType(t)}>
              <View
                className={`rounded-full px-4 py-2 ${
                  type === t ? 'bg-primaryBlue1' : 'bg-customGray3'
                }`}
              >
                <Text className={type === t ? 'text-white' : 'text-black'}>{t}</Text>
              </View>
            </Pressable>
          ))}
        </View>
        <Section title="" className="flex-1 px-4 pt-2">
          {groupedBills.length === 0 ? (
            <View className="flex-1 items-center justify-center">
              <Image
                source={FoFoImage}
                style={{ width: 150, height: 150, resizeMode: 'contain' }}
              />
              <Text className="mt-4 text-customGray1">No transactions found</Text>
            </View>
          ) : (
            <TransactionHistory
              groupedBills={groupedBills}
              type="account"
              onPressItem={handlePressItem}
            />
          )}
        </Section>
      </ScrollView>

      {/* 거래 상세 모달 */}
      <TransactionDetailModal
        isVisible={activeModal === 'DETAIL'}
        onClose={() => setActiveModal('NONE')}
        type="account"
        selectedTxDetail={selectedTxDetail}
      />

      {/* 계좌 별칭 수정 모달 */}
      <EditAccountAliasModal
        isVisible={activeModal === 'ALIAS'}
        onClose={() => setActiveModal('NONE')}
        acctNo={detailValue.acctNo}
        acctNick={detailValue.acctNick ?? detailValue.acctPrdNmEn}
      />

      {/* 메뉴 모달 */}
      <SettingModal
        isVisible={activeModal === 'SETTING'}
        onClose={() => setActiveModal('NONE')}
        setTitle="설정"
      >
        <Pressable onPress={() => setActiveModal('PRIMARY')}>
          <View className="pb-3">
            <Text>주 거래 계좌 설정하기</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => {
            setActiveModal('NONE');
            router.push({
              pathname: '/payment/VerificationPage',
              params: {
                successRoute: '/asset/my-account-link/MyAccountLinkPage',
                from: 'assets',
              },
            });
          }}
        >
          <View className="py-3">
            <Text>계좌 연결하기</Text>
          </View>
        </Pressable>
        <Pressable onPress={() => setActiveModal('DELETE')}>
          <View className="py-3">
            <Text>계좌 연결 해지하기</Text>
          </View>
        </Pressable>
      </SettingModal>

      {/* 해지 모달 */}
      <DeleteConfirmModal
        isVisible={activeModal === 'DELETE'}
        type="ACCOUNT"
        id={detailValue.acctNo}
        name={detailValue.acctNick ?? detailValue.acctPrdNmEn}
        onClose={() => setActiveModal('NONE')}
      />

      {/* 주계좌 설정 모달 */}
      <SetPrimaryItemModal
        isVisible={activeModal === 'PRIMARY'}
        type="ACCOUNT"
        currentPrimary={{
          id: '111-222-333',
          nick: 'Salary Account',
          name: 'Shinhan Checking',
        }}
        targetItem={{
          id: detailValue.acctNo,
          nick: detailValue.acctNick,
          name: detailValue.acctPrdNmEn,
        }}
        onClose={() => setActiveModal('NONE')}
        onConfirm={(acctNo) => {
          console.log('주계좌 변경 완료:', acctNo);
          setActiveModal('NONE');
        }}
      />
    </SafeAreaView>
  );
}
