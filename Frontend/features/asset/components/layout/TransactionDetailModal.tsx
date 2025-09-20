import dayjs from 'dayjs';
import React from 'react';
import { Text, View } from 'react-native';

import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';

type ModalType = 'card' | 'account';

interface TransactionDetailModalProps {
  isVisible: boolean;
  onClose: () => void;
  type: ModalType;
  selectedTxDetail: any | null;
}

/**
 * TransactionDetailModal
 *
 * 계좌/카드 거래 상세 내역을 하단 모달로 보여주는 컴포넌트
 *
 * @prop {boolean} isVisible - 모달 표시 여부 (true면 열림)
 * @prop {() => void} onClose - 모달 닫기 핸들러
 * @prop {"card" | "account"} type - 거래 타입 ("card" = 카드 거래, "account" = 계좌 거래)
 * @prop {any | null} selectedTxDetail - 선택된 거래 상세 데이터
 *
 * 사용 예시:
 * <TransactionDetailModal
 *   isVisible={isModalVisible}
 *   onClose={closeModal}
 *   type="account"
 *   selectedTxDetail={selectedTxDetail}
 * />
 */
export default function TransactionDetailModal({
  isVisible,
  onClose,
  type,
  selectedTxDetail,
}: TransactionDetailModalProps) {
  if (!selectedTxDetail) return null;

  // type별 데이터 매핑
  const getDetailItems = () => {
    if (type === 'card') {
      return [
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
      ];
    }

    if (type === 'account') {
      return [
        {
          label: '거래 금액',
          value: `${Number(selectedTxDetail.acctTxntBalance).toLocaleString('ko-KR')} KRW`,
        },
        { label: '거래 구분', value: selectedTxDetail.acctTxntType },
        { label: '거래 분류', value: selectedTxDetail.txntCtgNm },
        {
          label: '거래 일시',
          value: dayjs(selectedTxDetail.acctTxntCreatedAt).format('YYYY-MM-DD'),
        },
        { label: '내 계좌 번호', value: selectedTxDetail.accountNo },
        { label: '상대 계좌 번호', value: selectedTxDetail.txntCounterpartyAcct },
      ];
    }

    return [];
  };

  const detailItems = getDetailItems();

  // title도 type별로 달라짐
  const modalTitle =
    type === 'card' ? selectedTxDetail.merchant?.[0]?.mchtNm : selectedTxDetail.txntCounterpartyNm;

  return (
    <ModalBottom isVisible={isVisible} onClose={onClose} title={modalTitle}>
      <View className="mb-5 gap-3 px-2 ">
        {detailItems.map((item, index) => (
          <View key={index} className="flex flex-row justify-between py-1">
            <Text className="text-gray-600">{item.label}</Text>
            <Text className="font-medium">{item.value}</Text>
          </View>
        ))}
      </View>
    </ModalBottom>
  );
}
