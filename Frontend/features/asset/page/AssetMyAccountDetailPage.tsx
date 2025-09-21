import 'dayjs/locale/ko';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { acctTxntList } from '@/features/asset/api/accountBillList.mock';
import { mockAccountDetail } from '@/features/asset/api/accountDetail.mock'; // ✅ 목데이터 import
import DeleteConfirmModal from '@/features/asset/components/layout/DeleteConfirmModal';
import EditAccountAliasModal from '@/features/asset/components/layout/EditAccountAliasModal';
import SetPrimaryItemModal from '@/features/asset/components/layout/SetPrimaryItemModal';
import TransactionDetailModal from '@/features/asset/components/layout/TransactionDetailModal';
import { useDeleteMyAccountNickname } from '@/features/asset/hooks/useAccountQuery';
import Section from '@/features/shared/components/layout/section/Section';
import SettingModal from '@/features/shared/components/layout/SettingModal';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import { groupByDate } from '@/features/shared/utils/groupByDate';

import { useCardHeaderNavigation } from '../hooks/useCardMonthNavigation';

interface MyAccountDetailPageProps {
  id: string;
}

// 열 수 있는 모달 종류
type ModalType = 'NONE' | 'SETTING' | 'ALIAS' | 'DETAIL' | 'DELETE' | 'PRIMARY';

export default function MyAccountDetailPage({ id }: MyAccountDetailPageProps) {
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedTxDetail, setSelectedTxDetail] = useState<any>(null);

  // 단일 모달 상태
  const [activeModal, setActiveModal] = useState<ModalType>('NONE');

  const { selectedMonth } = useCardHeaderNavigation({
    onPressMenu: () => setActiveModal('SETTING'), // 메뉴 버튼 → SettingModal 열기
  });

  const groupedBills = groupByDate(acctTxntList, 'acctTxntCreatedAt');

  // 거래 클릭 시 상세 데이터 세팅 + 모달 열기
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

  // 목데이터 값
  const { acctNo, bankNmEn, acctNick, acctPrdNm, acctBalance, appliedInterRate } =
    mockAccountDetail.data;

  const deleteMyAccountNicknameMutation = useDeleteMyAccountNickname();

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      {/* 계좌 기본 정보 */}
      <Section childrenClassName="px-2 pb-2">
        <View className="flex flex-row items-center justify-between">
          <View>
            <View className="flex flex-row items-center gap-1">
              <Text className="body-md-regular">{acctNick ?? acctPrdNm}</Text>
              {/* 별칭 수정 버튼 */}
              <Pressable onPress={() => setActiveModal('ALIAS')}>
                <Ionicons name="create-outline" size={22} />
              </Pressable>
            </View>
            <Text className="title-xl-bold">{Number(acctBalance).toLocaleString()} KRW</Text>
            <Text className="body-sm-regular">
              {bankNmEn} {acctNo}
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
          <Text className="ml-20">{appliedInterRate}%</Text>
        </View>
      </Section>
      {/* 거래 내역 */}
      <ScrollView className="flex-1">
        <View className="ml-4 mt-4 flex-row gap-2">
          {['ALL', 'DEPOSIT', 'WITHDRAWAL'].map((type) => (
            <Pressable key={type} onPress={() => setSelectedType(type)}>
              <View
                className={`rounded-full px-4 py-2 ${
                  selectedType === type ? 'bg-primaryBlue1' : 'bg-customGray3'
                }`}
              >
                <Text className={selectedType === type ? 'text-white' : 'text-black'}>{type}</Text>
              </View>
            </Pressable>
          ))}
        </View>
        <Section title="" className="px-4 pt-2">
          <TransactionHistory
            groupedBills={groupedBills}
            type="account"
            onPressItem={handlePressItem}
          />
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
        acctNo={acctNo}
        acctNick={acctNick ?? acctPrdNm}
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
        id={acctNo}
        name={acctNick ?? acctPrdNm}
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
          id: acctNo,
          nick: acctNick,
          name: acctPrdNm,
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
