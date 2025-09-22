import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';

import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import { CheckCircle } from '../../qr/components/CheckCircle';

const formatKRW = (raw?: string) => {
  if (!raw) return '0';
  const onlyDigits = String(raw).replace(/\D/g, '');
  const normalized = onlyDigits.replace(/^0+/, '') || '0';
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const formatAcctNo = (raw?: string) => {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 15) {
    // 예: 942902-00-5345258 형태
    return `${digits.slice(0, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}`;
  }
  // 4자리마다 하이픈
  return digits.replace(/(\d{4})(?=\d)/g, '$1-');
};

type FinishParams = {
  amount?: string;
  toName?: string;
  toBankName?: string;
  toAcctNo?: string;

  // 하단 정보
  fromAcctLabel?: string;   // '내 국민 계좌' 등
  fromAcctLast4?: string;   // '0464'
  memo?: string;            // 받는 계좌 표시
  feeLabel?: string;        // '면제' 등

  // 완료 후 이동 경로(선택)
  successRoute?: string;
};

export default function TransferFinishScreen() {
  const params = useLocalSearchParams<Partial<FinishParams>>();

  const prettyAmount = useMemo(() => formatKRW(params.amount), [params.amount]);
  const prettyAcct = useMemo(() => formatAcctNo(params.toAcctNo), [params.toAcctNo]);

  const toName = params.toName ?? '수취인';
  const toBankName = params.toBankName ?? '국민은행';
  const fromAcctLabel = params.fromAcctLabel ?? '내 국민 계좌';
  const fromAcctLast4 = params.fromAcctLast4 ? `(${params.fromAcctLast4})` : '';
  const memo = params.memo ?? '—';
  const feeLabel = params.feeLabel ?? '면제';

  const onConfirm = () => {
    // 성공 후 이동 경로가 오면 거기로, 없으면 홈으로
    if (params.successRoute) {
      router.replace(params.successRoute as any);
    } else {
      router.replace('/'); // 앱 홈 등 원하는 곳
    }
  };

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
      <DetailLayout buttonText="Confirm" onPress={onConfirm}>
        {/* 상단 체크 아이콘 */}
        <View className="mt-12 items-center">
          <CheckCircle />
        </View>

        {/* 완료 문구 */}
        <View className="mt-8 items-center px-6">
          <Text className="title-xl-bold">To {toName ?? 'Recipient'}</Text>
          <Text className="mt-1 title-xl-bold">{prettyAmount} KRW</Text>
          <Text className="mt-2 title-lg-medium">Transfer completed</Text>


          {/* 은행/계좌번호 보조 라인 */}
          <View className="mt-4 flex-row items-center">
            <Text className="body-xs-medium text-grayText">{toBankName}</Text>
            <Text className="mx-2 text-grayText">·</Text>
            <Text className="body-xs-medium text-grayText">{prettyAcct}</Text>
          </View>
        </View>

        {/* 상세 섹션 */}
        <View className="mt-10 px-6">
          <Row label="From Account" value={`${fromAcctLabel} ${fromAcctLast4}`} />
          <Row label="Sender Name" value={memo} />
          <Row label="Transfer Fee" value={feeLabel} isLast />
        </View>
      </DetailLayout>
    </SafeAreaView>
  );
}

/** 한 줄 행 컴포넌트 */
function Row({
  label,
  value,
  isLast,
}: {
  label: string;
  value: string;
  isLast?: boolean;
}) {
  return (
    <View className={`flex-row items-center justify-between py-4`}>
      <Text className="body-sm-medium text-grayText">{label}</Text>
      <Text className="body-sm-bold">{value}</Text>
    </View>
  );
}
