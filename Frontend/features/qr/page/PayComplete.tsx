import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';

import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import { CheckCircle } from '../components/CheckCircle';
import { PaymentDetailRow } from '../components/PaymentDetailRow';

import { usePay } from '@/features/qr/hooks/usePayQuery';
import type { PayRequest } from '@/features/qr/types/pay/pay.request';
import type { PayResponse } from '@/features/qr/types/pay/pay.response';

function maskCard(no?: string) {
  return no ? `**** **** **** ${no.slice(-4)}` : '-';
}
function formatKRW(v?: string) {
  if (!v) return '-';
  const n = Number(v);
  if (Number.isNaN(n)) return v;
  return `${n.toLocaleString('ko-KR')}KRW`;
}
function formatDT(v?: string) {
  if (!v) return '-';
  // "YYYY-MM-DD HH:mm:ss" → "YYYY-MM-DDTHH:mm:ss" (플랫폼 파싱 호환)
  const d = new Date(v.replace(' ', 'T'));
  if (isNaN(d.getTime())) return v;

  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');

  // 예) 2025.09.01 15:31:24
  return `${y}.${m}.${dd} ${hh}:${mm}:${ss}`;
}

export default function PayComplete() {
  // VerificationScreen에서 successPayload(JSON) -> params로 전달된 값 받기
  // (CardSelect에서 payload에 cardNo, cvc, mchtCtgld, cardTxntBalance, autoPay 넣어서 넘겼다는 전제)
  const { cardNo, cvc, mchtUniqueNo, cardTxntBalance, autoPay, cardNick } = useLocalSearchParams<{
    cardNo?: string;
    cvc?: string;
    mchtUniqueNo?: string;
    cardTxntBalance?: string;
    autoPay?: string; // "true"면 자동 결제
    cardNick?: string; // 선택: 카드 별칭 전달한 경우
  }>();


  // 결제 요청 본문 구성
  const req: PayRequest | null = useMemo(() => {
    if (!cardNo || !cvc || !mchtUniqueNo || !cardTxntBalance) return null;
    return {
      cardNo: String(cardNo),
      cvc: String(cvc),
      mchtUniqueNo: String(mchtUniqueNo),
      cardTxntBalance: String(cardTxntBalance),
    };
  }, [cardNo, cvc, mchtUniqueNo, cardTxntBalance]);

  const { mutate: pay, data, isPending, error, reset } = usePay();
  const firedRef = useRef(false);

  // ✅ 자동 결제: 인증 성공 후 넘어올 때 autoPay="true"면 1회만 실행
  useEffect(() => {
    if (autoPay !== 'true') return;
    if (firedRef.current) return;
    if (!req) return;
    firedRef.current = true;
    pay(req, {
      onError: (err: any) => {
        console.log('PAY ERROR >>>', {
          status: err?.response?.status,
          data: err?.response?.data,
          req,
        });
      },
    });
  }, [autoPay, req, pay]);

  // 화면에 표시할 값 정리 (성공 시 응답 기반)
  const paid: PayResponse['data'] | undefined = data;

  const amountText = paid ? formatKRW(paid.cardTxntBalance) : formatKRW(cardTxntBalance);
  const methodText = cardNick ? cardNick : maskCard(cardNo); // 별칭 있으면 우선 표시
  const timeText = paid ? formatDT(paid.cardTxntCreatedAt) : '-';
  const merchantText = paid?.mchtNm ?? '-';

  // 버튼 동작: 에러면 "다시 시도", 진행중/성공이면 홈으로
  const buttonText = error ? '다시 시도' : isPending ? 'Processing...' : 'Confirm';
  const onButtonPress = () => {
    if (error && req) {
      // 재시도
      reset();
      firedRef.current = false;
      firedRef.current = true;
      pay(req, {
        onError: (err: any) => {
          console.log('PAY ERROR >>>', {
            status: err?.response?.status,
            data: err?.response?.data,
            req,
          });
        },
      });
      return;
    }
    router.replace('/');
  };

  return (
    <SafeAreaView edges={['bottom']} className="flex-1">
      <DetailLayout buttonText={buttonText} onPress={onButtonPress}>
        <View className="px-6 pt-40">
          <View className="flex-row items-center justify-between">
            <View className="pt-2">
              <Text className="title-xl-bold">
                {error ? 'Payment Failed' : isPending ? 'Processing...' : 'Payment Successful'}
              </Text>
              <Text className="display-xxl-bold">
                {amountText.replace('원', 'KRW')} {/* 상단은 KRW 표기 유지 */}
              </Text>
            </View>
            {!error && !isPending ? <CheckCircle /> : <View />}
          </View>
        </View>

        {/* 로딩 상태 표시 */}
        {isPending && (
          <View className="mt-8 items-center">
            <ActivityIndicator />
            <Text className="body-sm mt-3 text-grayText">Processing payment…</Text>
          </View>
        )}

        {/* 상세 정보 */}
        <View className="pt-32">
          <PaymentDetailRow
            label="Amount"
            value={formatKRW(paid?.cardTxntBalance ?? cardTxntBalance)}
          />
          <PaymentDetailRow label="Method" value={methodText} />
          <PaymentDetailRow label="Payment Date/Time" value={timeText} />
          <PaymentDetailRow label="Merchant" value={merchantText} />
        </View>
      </DetailLayout>
    </SafeAreaView>
  );
}
