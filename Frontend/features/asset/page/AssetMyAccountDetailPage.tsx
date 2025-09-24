import 'dayjs/locale/ko';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FoFoImage from '@/assets/png/FoFoQue.png';
import DeleteConfirmModal from '@/features/asset/components/layout/DeleteConfirmModal';
import EditAccountAliasModal from '@/features/asset/components/layout/EditAccountAliasModal';
import SetPrimaryItemModal from '@/features/asset/components/layout/SetPrimaryItemModal';
import TransactionDetailModal from '@/features/asset/components/layout/TransactionDetailModal';
import {
  useMyAccountList,
  useMyAccountTransactionDetail,
  useMyAccountTxAndDetail,
} from '@/features/asset/hooks/useAccountQuery';
import Section from '@/features/shared/components/layout/section/Section';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import { groupByDate } from '@/features/shared/utils/groupByDate';

import { useCardHeaderNavigation } from '../hooks/useCardMonthNavigation';
import BankLogo from '@/features/asset/components/ui/BankLogo';
import { useAuthStore } from '@/features/shared/store/authStore';
import queryClient from '@/features/shared/providers/QueryProvider';
import { GetMyAccountListResponse } from '@/features/asset/types/account/myAcct.response.dto';
import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';

interface MyAccountDetailPageProps {
  acctNo: string;
}

type ModalType = 'NONE' | 'SETTING' | 'ALIAS' | 'DETAIL' | 'DELETE' | 'PRIMARY';

export default function MyAccountDetailPage({ acctNo }: MyAccountDetailPageProps) {
  const [type, setType] = useState<string>('ALL');
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [selectedTxDetail, setSelectedTxDetail] = useState<any>(null);
  const [activeModal, setActiveModal] = useState<ModalType>('NONE');

  const mainAccountId = useAuthStore.getState().user?.primaryAcctId;
  const cachedAccountList = queryClient.getQueryData<GetMyAccountListResponse['data']>(
    ASSET_QUERY_KEYS.ACCOUNT.LIST,
  );
  const currentAccount = useMyAccountList({}).data?.accounts.find(
    (account) => account.acctNo === acctNo,
  );

  const mainAccount = cachedAccountList?.accounts.find(
    (account) => account.acctId === mainAccountId,
  );

  // ✅ 주계좌 설정 모달 열릴 때 로그 찍기
  useEffect(() => {
    if (activeModal === 'PRIMARY') {
      console.log('🔑 Main mainAccount:', mainAccount);
      console.log('🔑 Current mainAccount:', currentAccount);
    }
  }, [activeModal, mainAccount]);

  const { selectedMonth } = useCardHeaderNavigation({
    onPressMenu: () => setActiveModal('SETTING'),
  });

  const startDate = selectedMonth.startOf('month').format('YYYYMMDD');
  const endDate = selectedMonth.endOf('month').format('YYYYMMDD');

  // 계좌 상세 + 거래 목록
  const { data, isLoading, isError } = useMyAccountTxAndDetail(
    { acctNo },
    { acctNo, startDate, endDate, type },
  );

  // 선택된 거래 상세 쿼리 (모달이 열렸을 때만 실행)
  const {
    data: txDetail,
    isLoading: isTxDetailLoading,
    isError: isTxDetailError,
  } = useMyAccountTransactionDetail(
    { acctNo, acctTxntUniqueNo: selectedTxId ?? '' },
    { enabled: activeModal === 'DETAIL' && !!selectedTxId },
  );

  // 상세 쿼리 값이 바뀔 때마다 state 업데이트
  useEffect(() => {
    if (txDetail) {
      setSelectedTxDetail(txDetail);
    }
  }, [txDetail]);

  const detailValue = data?.detail;
  const txList = data?.transactionList.acctTxntList ?? [];
  const groupedBills = groupByDate(txList, 'acctTxntCreatedAt');

  // =============================
  // 분기 처리
  // =============================
  if (!detailValue) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
        <Text className="mt-4 text-customGray1">No account information available.</Text>
      </SafeAreaView>
    );
  }

  // =============================
  // 거래 클릭 핸들러
  // =============================
  const handlePressItem = (tx: any) => {
    setSelectedTxId(tx.acctTxntUniqueNo);
    setActiveModal('DETAIL');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      {/* 계좌 기본 정보 */}
      <Section childrenClassName="px-2 pb-2">
        <View className="flex flex-row items-center justify-between">
          <View>
            <View className="flex flex-row items-center gap-1">
              <Text
                className="max-w-[200px] body-md-regular"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {detailValue.acctNick ?? detailValue.acctPrdNmEn}
              </Text>
              <Pressable onPress={() => setActiveModal('ALIAS')}>
                <Ionicons name="create-outline" size={22} />
              </Pressable>
            </View>

            <Text className="title-xl-bold">
              {Number(detailValue.acctBalance).toLocaleString()} KRW
            </Text>
            <View className={'flex flex-row items-center gap-1'}>
              <BankLogo url={detailValue?.bank?.bankLogoUrl} size={20} />
              <Text className="body-sm-regular">
                {detailValue.bank.bankNmEn} ({detailValue.acctNo})
              </Text>
            </View>
          </View>
          <Pressable onPress={() => {}}>
            <View className="rounded-md bg-primaryBlue1 px-4 py-3">
              <Text className="text-white body-sm-medium">송금</Text>
            </View>
          </Pressable>
        </View>
        <View className="mt-4 flex flex-row rounded-md bg-customGray3 px-4 py-3">
          <Text>Interest rate</Text>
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
          {isLoading ? (
            <IsLoading />
          ) : isError ? (
            <IsError />
          ) : groupedBills.length === 0 ? (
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
        isLoading={isTxDetailLoading}
        isError={isTxDetailError}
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
            <Text>Set as Primary Account</Text>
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
            <Text>Link Account</Text>
          </View>
        </Pressable>
        <Pressable onPress={() => setActiveModal('DELETE')}>
          <View className="py-3">
            <Text>Unlink Account</Text>
          </View>
        </Pressable>
      </SettingModal>

      {/* 해지 모달 */}
      <DeleteConfirmModal
        isVisible={activeModal === 'DELETE'}
        type="ACCOUNT"
        acctNo={detailValue.acctNo}
        name={detailValue.acctNick ?? detailValue.acctPrdNmEn}
        onClose={() => setActiveModal('NONE')}
      />

      {/* 주계좌 설정 모달 */}
      <SetPrimaryItemModal
        isVisible={activeModal === 'PRIMARY'}
        type="ACCOUNT"
        currentPrimary={{
          acctNo: mainAccount?.acctNo,
          nick: mainAccount?.acctNick,
          name: mainAccount?.acctPrdNmEn,
        }}
        targetItem={{
          acctNo: detailValue.acctNo,
          nick: detailValue.acctNick,
          name: detailValue.acctPrdNmEn,
        }}
        onClose={() => setActiveModal('NONE')}
        onConfirm={(acctId) => {
          console.log('주계좌 변경 완료:', acctId);
          setActiveModal('NONE');
        }}
      />
    </SafeAreaView>
  );
}
