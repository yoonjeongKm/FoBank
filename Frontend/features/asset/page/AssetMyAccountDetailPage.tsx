import 'dayjs/locale/ko';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import DeleteConfirmModal from '@/features/asset/components/layout/DeleteConfirmModal';
import EditAccountAliasModal from '@/features/asset/components/layout/EditAccountAliasModal';
import SetPrimaryItemModal from '@/features/asset/components/layout/SetPrimaryItemModal';
import TransactionDetailModal from '@/features/asset/components/layout/TransactionDetailModal';
import BankLogo from '@/features/asset/components/ui/BankLogo';
import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';
import {
  useMyAccountDetail,
  useMyAccountList,
  useMyAccountTransactionDetail,
  useMyAccountTxAndDetail,
} from '@/features/asset/hooks/useAccountQuery';
import type { GetMyAccountListResponse } from '@/features/asset/types/account/myAcct.response.dto';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import queryClient from '@/features/shared/providers/QueryProvider';
import { useAuthStore } from '@/features/shared/store/authStore';
import { requirePinVerification } from '@/features/shared/utils/authRedirect';
import { groupByDate } from '@/features/shared/utils/groupByDate';

import { useCardHeaderNavigation } from '../hooks/useCardMonthNavigation';

interface MyAccountDetailPageProps {
  acctNo: string;
}

type ModalType = 'NONE' | 'SETTING' | 'ALIAS' | 'DETAIL' | 'DELETE' | 'PRIMARY';
type TxFilterType = 'ALL' | 'DEPOSIT' | 'WITHDRAWAL';

export default function MyAccountDetailPage({ acctNo }: MyAccountDetailPageProps) {
  const [type, setType] = useState<TxFilterType>('ALL');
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
  const currentAccountId = currentAccount?.acctId;
  const myAccountDetail = useMyAccountDetail({ acctNo });

  const { selectedMonth } = useCardHeaderNavigation({
    onPressMenu: () => setActiveModal('SETTING'),
  });

  const startDate = selectedMonth.startOf('month').format('YYYYMMDD');
  const endDate = selectedMonth.endOf('month').format('YYYYMMDD');

  const { data, isLoading, isError } = useMyAccountTxAndDetail(
    { acctNo },
    { acctNo, startDate, endDate, type: 'ALL' }, // 서버는 ALL로 가져오고 프론트에서 필터링
  );

  // 선택된 거래 상세
  const {
    data: txDetail,
    isLoading: isTxDetailLoading,
    isError: isTxDetailError,
  } = useMyAccountTransactionDetail(
    { acctNo, acctTxntUniqueNo: selectedTxId ?? '' },
    { enabled: activeModal === 'DETAIL' && !!selectedTxId },
  );

  useEffect(() => {
    if (txDetail) {
      setSelectedTxDetail(txDetail);
    }
  }, [txDetail]);

  const detailValue = data?.detail;
  const allTxList = data?.transactionList.acctTxntList ?? [];

  // ✅ 타입 매핑 테이블
  const typeMap: Record<TxFilterType, string[]> = {
    ALL: [],
    DEPOSIT: ['DEPOSIT', 'DEPOSIT_TRANSFER'],
    WITHDRAWAL: ['WITHDRAWAL', 'WITHDRAWAL_TRANSFER'],
  };

  const selectedTypes = typeMap[type];

  // ✅ 필터링 적용
  const txList =
    type === 'ALL' ? allTxList : allTxList.filter((tx) => selectedTypes.includes(tx.acctTxntType));

  const groupedBills = groupByDate(txList, 'acctTxntCreatedAt');

  const handlePressItem = (tx: any) => {
    setSelectedTxId(tx.acctTxntUniqueNo);
    setActiveModal('DETAIL');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['bottom']}>
      <ScrollView className="flex-1 p-4">
        {/* 📌 계좌 기본 정보 카드 */}
        <View
          className="mb-4 rounded-3xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          {isLoading ? (
            <IsLoading />
          ) : isError ? (
            <IsError content="Failed to load account details. Please try again." />
          ) : !detailValue ? (
            <IsError content="No account information available." />
          ) : (
            <View className="flex flex-row items-start justify-between">
              <View className="flex-1">
                <View className="flex flex-row items-center gap-1">
                  <Text className="flex-shrink body-md-regular" numberOfLines={1}>
                    {detailValue.acctNick ?? detailValue.acctPrdNmEn}
                  </Text>
                  <Pressable onPress={() => setActiveModal('ALIAS')} className={'mr-2'}>
                    <Ionicons name="create-outline" size={20} />
                  </Pressable>
                </View>
                {/* ✅ 월별 거래 총합 (항상 ALL 기준) */}
                <Text className="mt-1 text-gray-900 title-xl-bold">
                  {Number(myAccountDetail?.data?.acctBalance ?? 0).toLocaleString('ko-KR')} KRW
                </Text>
                <View className="mt-1 flex flex-row items-center gap-1">
                  <BankLogo url={detailValue.bank?.bankLogoUrl} size={20} />
                  <Text className="text-gray-600 body-sm-regular">
                    {detailValue.bank.bankNmEn} ({detailValue.acctNo})
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => {
                  router.push({
                    pathname: '/transfer/TransferPage',
                    params: { acctNo: String(detailValue.acctNo) },
                  });
                }}
              >
                <View className="rounded-md bg-primaryBlue1 px-4 py-2">
                  <Text className="text-white body-sm-medium">Send</Text>
                </View>
              </Pressable>
            </View>
          )}
        </View>

        {/* 📌 거래 내역 카드 */}
        <View
          className="rounded-3xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          {/* 필터 버튼 */}
          <View className="mb-4 flex-row gap-2">
            {(['ALL', 'DEPOSIT', 'WITHDRAWAL'] as TxFilterType[]).map((t) => (
              <Pressable key={t} onPress={() => setType(t)}>
                <View
                  className={`rounded-full px-4 py-2 ${
                    type === t ? 'bg-primaryBlue1' : 'bg-gray-200'
                  }`}
                >
                  <Text className={type === t ? 'text-white' : 'text-gray-700'}>{t}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          {isLoading ? (
            <IsLoading />
          ) : isError ? (
            <IsError content="Failed to load account transactions. Please try again." />
          ) : groupedBills.length === 0 ? (
            <IsError content="There are no transactions for this month." />
          ) : (
            <TransactionHistory
              groupedBills={groupedBills}
              type="account"
              onPressItem={handlePressItem}
            />
          )}
        </View>
      </ScrollView>

      {/* 모달들 */}
      <TransactionDetailModal
        isVisible={activeModal === 'DETAIL'}
        onClose={() => setActiveModal('NONE')}
        type="account"
        selectedTxDetail={selectedTxDetail}
        isLoading={isTxDetailLoading}
        isError={isTxDetailError}
      />

      <EditAccountAliasModal
        isVisible={activeModal === 'ALIAS'}
        onClose={() => setActiveModal('NONE')}
        acctNo={detailValue?.acctNo}
        acctNick={detailValue?.acctNick ?? detailValue?.acctPrdNmEn}
      />

      <SettingModal
        isVisible={activeModal === 'SETTING'}
        onClose={() => setActiveModal('NONE')}
        setTitle="Setting"
      >
        <Pressable onPress={() => setActiveModal('PRIMARY')}>
          <View className="pb-3">
            <Text>Set as Primary Account</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => {
            setActiveModal('NONE');
            requirePinVerification('/asset/my-account-link/MyAccountLinkPage');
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

      <DeleteConfirmModal
        isVisible={activeModal === 'DELETE'}
        type="ACCOUNT"
        acctNo={detailValue?.acctNo}
        name={detailValue?.acctNick ?? detailValue?.acctPrdNmEn}
        onClose={() => setActiveModal('NONE')}
      />

      <SetPrimaryItemModal
        acctId={currentAccountId ?? -1}
        isVisible={activeModal === 'PRIMARY'}
        type="ACCOUNT"
        currentPrimary={{
          acctNo: mainAccount?.acctNo,
          nick: mainAccount?.acctNick,
          name: mainAccount?.acctPrdNmEn,
        }}
        targetItem={{
          acctNo: detailValue?.acctNo,
          nick: detailValue?.acctNick,
          name: detailValue?.acctPrdNmEn,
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
