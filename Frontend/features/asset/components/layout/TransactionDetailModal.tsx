import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { useMyCardTransactionDetail } from '@/features/asset/hooks/useCardQuery';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';

type ModalType = 'card' | 'account';

interface TransactionDetailModalProps {
  isVisible: boolean;
  onClose: () => void;
  type: ModalType;
  selectedTxDetail: any | null;
  isLoading?: boolean;
  isError?: boolean;
}

export default function TransactionDetailModal({
  isVisible,
  onClose,
  type,
  selectedTxDetail,
  isLoading,
  isError,
}: TransactionDetailModalProps) {
  const [showLoading, setShowLoading] = useState(false);

  // 카드 거래 상세 정보를 가져오기 위한 쿼리
  const {
    data: transactionDetail,
    isLoading: isDetailLoading,
    isError: isDetailError,
  } = useMyCardTransactionDetail(
    {
      cardNo: selectedTxDetail?.cardNo || '',
      transactionUniqueNo: selectedTxDetail?.cardTxntUniqueNo || '',
    },
    {
      enabled: !!(
        selectedTxDetail?.cardTxntUniqueNo &&
        selectedTxDetail?.cardNo &&
        type === 'card' &&
        isVisible
      ),
    },
  );

  useEffect(() => {
    let timer: number;

    if (isLoading || (type === 'card' && isDetailLoading)) {
      timer = setTimeout(() => setShowLoading(true), 1000);
    } else {
      setShowLoading(false);
    }

    return () => {
      clearTimeout(timer);
    };
  }, [isLoading, isDetailLoading, type]);

  if (!isVisible) return null;

  if (showLoading || (type === 'card' && isDetailLoading)) {
    return (
      <ModalBottom isVisible={isVisible} onClose={onClose} title="Loading Transaction Details">
        <IsLoading />
      </ModalBottom>
    );
  }

  if (isError || isDetailError || !selectedTxDetail) {
    return (
      <ModalBottom isVisible={isVisible} onClose={onClose} title="Transaction Details">
        <IsError />
      </ModalBottom>
    );
  }

  const getDetailItems = () => {
    // 디버깅을 위한 로그
    console.log('TransactionDetailModal - selectedTxDetail:', selectedTxDetail);
    console.log('TransactionDetailModal - ctgNmEn:', selectedTxDetail?.ctgNmEn);
    console.log('TransactionDetailModal - transactionDetail:', transactionDetail);
    console.log('TransactionDetailModal - cardTxntStatus:', transactionDetail?.cardTxntStatus);

    if (type === 'account') {
      return [
        {
          label: 'Amount',
          value: `${Number(selectedTxDetail.acctTxntBalance).toLocaleString('en-US')} KRW`,
        },
        { label: 'Type', value: selectedTxDetail.acctTxntType },
        {
          label: 'Date & Time',
          value: dayjs(selectedTxDetail.acctTxntCreatedAt).format('YYYY-MM-DD HH:mm:ss'),
        },
        {
          label: 'Balance After',
          value: `${Number(selectedTxDetail.balanceAfter).toLocaleString('en-US')} KRW`,
        },
        { label: 'Display Name', value: selectedTxDetail.displayName ?? '-' },
        {
          label: 'Deposit Source',
          value: selectedTxDetail.depositSource
            ? `${selectedTxDetail.depositSource.bankNmEn} (${selectedTxDetail.depositSource.accountNo})`
            : '-',
        },
        {
          label: 'Withdrawal Source',
          value: selectedTxDetail.withdrawalSource
            ? `${selectedTxDetail.withdrawalSource.bankNmEn} (${selectedTxDetail.withdrawalSource.accountNo})`
            : '-',
        },
      ];
    }

    if (type === 'card') {
      // 상세 API에서 가져온 데이터가 있으면 사용, 없으면 기본 데이터 사용
      const detailData = transactionDetail || selectedTxDetail;

      return [
        {
          label: 'Amount',
          value: `-${Number(detailData.cardTxntBalance).toLocaleString('en-US')} KRW`,
        },
        {
          label: 'Status',
          value:
            detailData.cardTxntStatus !== undefined
              ? detailData.cardTxntStatus
                ? 'Success'
                : 'Failed'
              : '-',
        },
        {
          label: 'Statement Reflected',
          value:
            detailData.cardBillStatementsStatus !== undefined
              ? detailData.cardBillStatementsStatus
                ? 'Completed'
                : 'Pending'
              : '-',
        },
        { label: 'Category', value: detailData.ctgNmEn || detailData.txntCtgNm || '-' },
        {
          label: 'Date & Time',
          value: dayjs(detailData.cardTxntCreatedAt).format('YYYY-MM-DD HH:mm:ss'),
        },
      ];
    }

    return [];
  };

  const detailItems = getDetailItems();

  const modalTitle =
    type === 'card'
      ? (selectedTxDetail.mchtNm ?? selectedTxDetail.merchant?.[0]?.mchtNm ?? 'Card Transaction')
      : (selectedTxDetail.displayName ?? 'Account Transaction');

  return (
    <ModalBottom isVisible={isVisible} onClose={onClose} title={modalTitle}>
      <View className="mb-5 gap-3 px-2">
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
