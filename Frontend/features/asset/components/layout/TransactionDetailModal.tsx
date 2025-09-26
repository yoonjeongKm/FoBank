import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { useMyCardTransactionDetail } from '@/features/asset/hooks/useCardQuery';
import type { GetCardTransactionListResponse } from '@/features/asset/types/card/myCard.response.dto';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';

type ModalType = 'card' | 'account';

// 카드 거래 목록 항목 타입 (cardNo 필드 추가)
type CardTransactionItem = GetCardTransactionListResponse['data']['cardTxntList'][0] & {
  cardNo?: string;
};

// 계좌 거래 항목 타입 (기본 구조)
interface AccountTransactionItem {
  acctTxntBalance: string;
  acctTxntType: string;
  acctTxntCreatedAt: string;
  balanceAfter: string;
  displayName?: string;
  depositSource?: {
    bankNmEn: string;
    accountNo: string;
  };
  withdrawalSource?: {
    bankNmEn: string;
    accountNo: string;
  };
}

interface TransactionDetailModalProps {
  isVisible: boolean;
  onClose: () => void;
  type: ModalType;
  selectedTxDetail: CardTransactionItem | AccountTransactionItem | null;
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
      cardNo: (selectedTxDetail as CardTransactionItem)?.cardNo || '',
      transactionUniqueNo: (selectedTxDetail as CardTransactionItem)?.cardTxntUniqueNo || '',
    },
    {
      enabled: !!(
        (selectedTxDetail as CardTransactionItem)?.cardTxntUniqueNo &&
        (selectedTxDetail as CardTransactionItem)?.cardNo &&
        type === 'card' &&
        isVisible
      ),
    },
  );

  useEffect(() => {
    let timer: number;

    if (isLoading || (type === 'card' && isDetailLoading)) {
      timer = setTimeout(() => setShowLoading(true), 500);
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
    if (type === 'account') {
      const accountTxDetail = selectedTxDetail as AccountTransactionItem;
      return [
        {
          label: 'Amount',
          value: `${Number(accountTxDetail.acctTxntBalance).toLocaleString('en-US')} KRW`,
        },
        { label: 'Type', value: accountTxDetail.acctTxntType },
        {
          label: 'Date & Time',
          value: dayjs(accountTxDetail.acctTxntCreatedAt).format('YYYY-MM-DD HH:mm:ss'),
        },
        {
          label: 'Balance After',
          value: `${Number(accountTxDetail.balanceAfter).toLocaleString('en-US')} KRW`,
        },
        { label: 'Display Name', value: accountTxDetail.displayName ?? '-' },
        {
          label: 'Deposit Source',
          value: accountTxDetail.depositSource
            ? `${accountTxDetail.depositSource.bankNmEn} (${accountTxDetail.depositSource.accountNo})`
            : '-',
        },
        {
          label: 'Withdrawal Source',
          value: accountTxDetail.withdrawalSource
            ? `${accountTxDetail.withdrawalSource.bankNmEn} (${accountTxDetail.withdrawalSource.accountNo})`
            : '-',
        },
      ];
    }

    if (type === 'card') {
      const cardTxDetail = selectedTxDetail as CardTransactionItem;
      // 상세 API에서 가져온 데이터가 있으면 사용, 없으면 기본 데이터 사용
      const detailData = transactionDetail || cardTxDetail;

      return [
        {
          label: 'Amount',
          value: `-${Number(detailData.cardTxntBalance).toLocaleString('en-US')} KRW`,
        },
        {
          label: 'Status',
          value:
            transactionDetail?.cardTxntStatus !== undefined
              ? transactionDetail.cardTxntStatus
                ? 'Success'
                : 'Failed'
              : '-',
        },
        {
          label: 'Statement Reflected',
          value:
            transactionDetail?.cardBillStatementsStatus !== undefined
              ? transactionDetail.cardBillStatementsStatus
                ? 'Completed'
                : 'Pending'
              : '-',
        },
        { label: 'Category', value: (detailData as any).ctgNmEn || '-' },
        {
          label: 'Date & Time',
          value: dayjs(detailData.cardTxntCreatedAt).format('YYYY-MM-DD HH:mm:ss'),
        },
      ];
    }

    return [];
  };

  const detailItems = getDetailItems();

  const getCardModalTitle = () => {
    if (type !== 'card') {
      return (selectedTxDetail as AccountTransactionItem)?.displayName ?? 'Account Transaction';
    }

    // 카드 거래인 경우 타입 가드 사용
    const cardTxDetail = selectedTxDetail as CardTransactionItem;

    // 영문명과 한글명을 모두 가져오기
    const englishName = (transactionDetail as any)?.mchtNmEn ?? cardTxDetail?.mchtNmEn;
    const koreanName = (transactionDetail as any)?.mchtNm ?? cardTxDetail?.mchtNm;

    // 둘 다 있으면 "영문명 (한글명)" 형태로 표시
    if (englishName && koreanName && englishName !== koreanName) {
      return `${englishName} (${koreanName})`;
    }

    // 하나만 있거나 같으면 그대로 표시
    return englishName || koreanName || 'Card Transaction';
  };

  const modalTitle = getCardModalTitle();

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
