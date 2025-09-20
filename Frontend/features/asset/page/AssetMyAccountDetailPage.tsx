import 'dayjs/locale/ko';

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { acctTxntList } from '@/features/asset/api/accountBillList.mock';
import TransactionDetailModal from '@/features/asset/components/layout/TransactionDetailModal';
import EditAccountAliasModal from '@/features/asset/components/layout/EditAccountAliasModal';
import Section from '@/features/shared/components/layout/section/Section';
import TransactionHistory from '@/features/shared/components/ui/TransactionHistory/TransactionHistory';
import { groupByDate } from '@/features/shared/utils/groupByDate';

import { useCardHeaderNavigation } from '../hooks/useCardMonthNavigation';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';

interface MyAccountDetailPageProps {
  id: string;
}

export default function MyAccountDetailPage({ id }: MyAccountDetailPageProps) {
  const [selectedType, setSelectedType] = useState<string>('ALL');

  // 거래 상세 모달 상태
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedTxDetail, setSelectedTxDetail] = useState<any>(null);

  // 계좌 별칭 수정 모달 상태
  const [isAliasModalVisible, setIsAliasModalVisible] = useState(false);

  // 메뉴 모달 상태
  const [isMenuModalVisible, setIsMenuModalVisible] = useState(false);

  // 헤더 네비게이션 훅 사용 (… 버튼 누르면 메뉴 모달 열기)
  const { selectedMonth } = useCardHeaderNavigation({
    onPressMenu: () => setIsMenuModalVisible(true),
  });

  const groupedBills = groupByDate(acctTxntList, 'acctTxntCreatedAt');

  // 거래 상세 모달 닫기
  const closeModal = () => setIsModalVisible(false);

  // 거래 클릭 시 상세 데이터 세팅 + 모달 오픈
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
    setIsModalVisible(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      {/* 계좌 기본 정보 */}
      <Section childrenClassName={'px-2 pb-2'}>
        <View className={'flex flex-row items-center justify-between'}>
          <View>
            <View className={'flex flex-row items-center gap-1'}>
              <Text className="body-md-regular">직장인우대통장-저축예금</Text>
              {/* 별칭 수정 버튼 */}
              <Pressable onPress={() => setIsAliasModalVisible(true)}>
                <Ionicons name={'create-outline'} size={22} />
              </Pressable>
            </View>
            <Text className="title-xl-bold">3,668,126 KRW</Text>
            <Text className="body-sm-regular">국민은행 {id}</Text>
          </View>
          <Pressable onPress={() => {}}>
            <View className={'rounded-md bg-primaryBlue1 px-4 py-3'}>
              <Text className={'text-white body-sm-medium'}>송금</Text>
            </View>
          </Pressable>
        </View>
        <View className={'mt-4 flex flex-row rounded-md bg-customGray3 px-4 py-3'}>
          <Text>금리</Text>
          <Text className={'ml-20'}>0.1%</Text>
        </View>
      </Section>

      {/* 거래 내역 */}
      <ScrollView className="flex-1">
        <View className={'ml-4 mt-4 flex-row gap-2'}>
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
        <Section title="" className="px-4">
          <TransactionHistory
            groupedBills={groupedBills}
            type="account"
            onPressItem={handlePressItem}
          />
        </Section>
      </ScrollView>

      {/* 거래 상세 모달 */}
      <TransactionDetailModal
        isVisible={isModalVisible}
        onClose={closeModal}
        type="account"
        selectedTxDetail={selectedTxDetail}
      />

      {/* 계좌 별칭 수정 모달 */}
      <EditAccountAliasModal
        isVisible={isAliasModalVisible}
        onClose={() => setIsAliasModalVisible(false)}
        acctNo={id}
        acctNick={'직장인우대통장-저축예금'}
      />

      {/* 메뉴 모달 */}
      <AlertModal
        isVisible={isMenuModalVisible}
        onClose={() => setIsMenuModalVisible(false)}
        title="계좌 메뉴"
        variant="double-confirm-btn"
        onConfirm={() => console.log('확인')}
      >
        <Pressable
          className="py-3"
          onPress={() => {
            console.log('옵션 1 클릭');
            setIsMenuModalVisible(false);
          }}
        >
          <Text>옵션 1</Text>
        </Pressable>

        <Pressable
          className="py-3"
          onPress={() => {
            console.log('옵션 2 클릭');
            setIsMenuModalVisible(false);
          }}
        >
          <Text>옵션 2</Text>
        </Pressable>
      </AlertModal>
    </SafeAreaView>
  );
}
