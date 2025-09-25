import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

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

  useEffect(() => {
    let timer: number;

    if (isLoading) {
      timer = setTimeout(() => setShowLoading(true), 1000);
    } else {
      setShowLoading(false);
    }

    return () => {
      clearTimeout(timer);
    };
  }, [isLoading]);

  if (!isVisible) return null;

  if (showLoading) {
    return (
      <ModalBottom isVisible={isVisible} onClose={onClose} title="Loading Transaction Details">
        <IsLoading />
      </ModalBottom>
    );
  }

  if (isError || !selectedTxDetail) {
    return (
      <ModalBottom isVisible={isVisible} onClose={onClose} title="Transaction Details">
        <IsError />
      </ModalBottom>
    );
  }

  const getDetailItems = () => {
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
      return [
        {
          label: 'Amount',
          value: `${Number(selectedTxDetail.cardTxntBalance).toLocaleString('en-US')} KRW`,
        },
        { label: 'Status', value: selectedTxDetail.cardTxntStatus ? 'Success' : 'Failed' },
        {
          label: 'Statement Reflected',
          value: selectedTxDetail.cardBillStatementsStatus ? 'Completed' : 'Pending',
        },
        { label: 'Category', value: selectedTxDetail.txntCtgNm },
        {
          label: 'Date & Time',
          value: dayjs(selectedTxDetail.cardTxntCreatedAt).format('YYYY-MM-DD HH:mm:ss'),
        },
      ];
    }

    return [];
  };

  const detailItems = getDetailItems();

  const modalTitle =
    type === 'card'
      ? (selectedTxDetail.merchant?.[0]?.mchtNm ?? 'Card Transaction')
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
