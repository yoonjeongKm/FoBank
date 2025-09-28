import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import DetailLayout from '@/features/shared/components/layout/DetailLayout';

import { CheckCircle } from '../../qr/components/CheckCircle';
import { Row } from '../components/Row';
import { formatAcctNo, formatDT, formatKRW } from '../constants/commonfunction';
import type { FinishParams } from '../constants/typestorage';
import { useTransfer } from '../hooks/useTransferQuery';
import type { TransferRequest } from '../types/transfer.request';

export default function TransferFinishScreen() {
  const params = useLocalSearchParams<Partial<FinishParams>>();

  const prettyAmount = useMemo(() => formatKRW(params.acctTxntBalance), [params.acctTxntBalance]);
  const prettyAcct = useMemo(() => formatAcctNo(params.toAcctNo), [params.toAcctNo]);

  const toName = params.toName ?? 'Recipient';
  const toBankName = params.toBankName ?? '-';
  const fromAcctLabel = params.fromAcctLabel ?? 'My Account';
  const fromAcctLast4 = params.fromAcctLast4 ? `(${params.fromAcctLast4})` : '';
  const memo = params.memo ?? '—';
  const feeLabel = params.feeLabel ?? 'No fee';

  const amountNum = useMemo(() => Number(params.acctTxntBalance ?? '0'), [params.acctTxntBalance]);
  const fromBankCode = params.fromBankCode ? String(params.fromBankCode) : '';
  const fromAcctNo = params.fromAcctNo ? String(params.fromAcctNo).replace(/\D/g, '') : '';
  const toBankCode = params.toBankCode ? String(params.toBankCode) : '';
  const toAcctNo = params.toAcctNo ? String(params.toAcctNo).replace(/\D/g, '') : '';
  const acctHolder = params.acctHolder ? String(params.acctHolder) : '';

  const req: TransferRequest | null = useMemo(() => {
    // 필수값 모두 체크
    if (!amountNum || !fromBankCode || !fromAcctNo || !toBankCode || !toAcctNo || !acctHolder)
      return null;
    return {
      acctTxntBalance: amountNum,
      fromBankCode,
      fromAcctNo,
      toBankCode,
      toAcctNo,
      acctHolder,
    };
  }, [amountNum, fromBankCode, fromAcctNo, toBankCode, toAcctNo, acctHolder]);

  // ---------- mutation ----------
  const { mutate: transfer, data, isPending, error, reset } = useTransfer();
  const firedRef = useRef(false);

  // 인증성공 후 이 페이지에 들어오면 1회 자동 송금
  useEffect(() => {
    if (!req) return; // 요청바디 준비 전
    if (firedRef.current) return; // 중복호출 방지
    firedRef.current = true;
    transfer(req);
  }, [req, transfer]);

  const onConfirm = () => {
    if (error && req) {
      // 에러 시 재시도
      reset();
      firedRef.current = false;
      firedRef.current = true;
      transfer(req);
      return;
    }
    if (params.successRoute) router.replace(params.successRoute as any);
    else router.replace('/');
  };

  const paidAtText = useMemo(() => {
    if (isPending) return 'Processing...';
    return data?.acctTxntCreatedAt ? formatDT(data.acctTxntCreatedAt) : '-';
  }, [isPending, data?.acctTxntCreatedAt]);

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
      <DetailLayout
        buttonText={error ? 'Retry' : isPending ? 'Processing...' : 'Confirm'}
        onPress={onConfirm}
      >
        {/* 상단 체크/스피너 */}
        <View className="mt-12 items-center">
          {isPending ? <ActivityIndicator /> : error ? null : <CheckCircle />}
        </View>

        {/* 완료 문구/상태 */}
        <View className="mt-8 items-center px-6">
          <Text className="title-xl-bold">To {toName}</Text>
          <Text className="mt-1 title-xl-bold">{prettyAmount} KRW</Text>
          <Text className="mt-2 title-xl-bold">
            {error ? 'Transfer Failed' : 'Transfer completed'}
          </Text>

          <View className="mt-4 flex-row items-center">
            <Text className="text-grayText body-xs-medium">{toBankName}</Text>
            <Text className="mx-2 text-grayText">·</Text>
            <Text className="text-grayText body-xs-medium">{prettyAcct}</Text>
          </View>
        </View>

        {/* 상세 섹션 */}
        <View className="mt-10 px-6">
          <Row label="From Account" value={`${fromAcctLabel} ${fromAcctLast4}`} />
          <Row label="Sender Name" value={memo} />
          <Row label="Transfer Date/Time" value={paidAtText} />
          <Row label="Transfer Fee" value={feeLabel} isLast />
        </View>
      </DetailLayout>
    </SafeAreaView>
  );
}
