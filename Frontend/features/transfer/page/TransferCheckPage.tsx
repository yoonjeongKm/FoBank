// features/transfer/page/TransferCheckPage.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, ImageSourcePropType, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import { Entypo } from '@expo/vector-icons';
import QuickChip from '../components/QuickChip';
import RecipientMemoModal from './RecipientMemoModal';
import { SvgUri } from 'react-native-svg';
import { useCheckAccountHolder } from '../hooks/useCheckAccountHolderQuery';

const formatKRW = (raw?: string) => {
  if (!raw) return '0';
  const onlyDigits = String(raw).replace(/\D/g, '');
  const normalized = onlyDigits.replace(/^0+/, '') || '0';
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const formatAcctNo = (raw?: string) => {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 15) return `${digits.slice(0, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}`;
  return digits.replace(/(\d{4})(?=\d)/g, '$1-');
};

type CheckPageParams = {
  amount?: string;
  fromName?: string; // 필요하면 사용
  toBankName?: string;
  toAcctNo?: string;
  toLogo?: string; // 문자열 URI
  fromLogo?: string; // 문자열 URI
  fromAcctLabel?: string;
  fromAcctLast4?: string;
  toBankCode?: string;
  fromBankCode?: string;
  fromAcctNo?: string;
};

export default function TransferCheckScreen() {
  // ✅ 한 번만 구조분해 + 충돌 방지를 위해 별칭 사용(선택)
  const {
    amount: amountParam,
    fromName, // 필요 시 사용
    toBankName,
    toAcctNo,
    toLogo,
    fromLogo,
    fromAcctLabel,
    fromAcctLast4,
    toBankCode,
    fromBankCode,
    fromAcctNo,
  } = useLocalSearchParams<Partial<CheckPageParams>>();

  const prettyAmount = useMemo(() => formatKRW(amountParam), [amountParam]);
  const prettyAcct = useMemo(() => formatAcctNo(toAcctNo), [toAcctNo]);

  const sanitizedAcctNo = typeof toAcctNo === 'string' ? toAcctNo.replace(/\D/g, '') : undefined;
  const bankCodeStr = typeof toBankCode === 'string' ? toBankCode : undefined;

  const holderParams = useMemo(
    () =>
      bankCodeStr && sanitizedAcctNo
        ? { bankCode: bankCodeStr, acctNo: sanitizedAcctNo }
        : undefined,
    [bankCodeStr, sanitizedAcctNo],
  );

  // 받는 계좌 표기(메모)
  const [memoOpen, setMemoOpen] = useState(false);
  const [receiverMemo, setReceiverMemo] = useState(fromName ?? '');

  const {
    data: holderData,
    isLoading: holderLoading,
    error: holderError,
  } = useCheckAccountHolder(holderParams);
  // API 응답에서 예금주/은행명
  const resolvedToName = holderData?.acctHolder; // ← 화면에 표시할 이름
  const resolvedBankName = toBankName ?? holderData?.bankNmEn ?? ''; // 넘어온 값 없으면 응답의 영문 은행명 사용

  // ↪ 화살표 애니메이션
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [t]);

  const translateX = t.interpolate({ inputRange: [0, 1], outputRange: [0, 12] });
  const arrowOpacity = [
    t.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [1, 0.3, 0.3, 1] }),
    t.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0.3, 1, 0.3, 0.3] }),
    t.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0.3, 0.3, 1, 0.3] }),
  ];

  //로고처리
  const isSvgUri = (u?: string) => !!u && u.split('?')[0].toLowerCase().endsWith('.svg');
  const fromLogoUri = typeof fromLogo === 'string' ? fromLogo : undefined;
  const toLogoUri = typeof toLogo === 'string' ? toLogo : undefined;

  const handleNext = () => {
    const finishParams = {
      acctTxntBalance: Number(amountParam), // '10000' 같은 문자열
      toName: resolvedToName ?? '',
      toBankName: resolvedBankName,
      fromBankCode,
      fromAcctNo,
      toBankCode,
      toAcctNo,
      acctHolder: receiverMemo,
      fromAcctLabel,
      fromAcctLast4,
      memo: receiverMemo ?? '', // 받는 계좌 표기 (발신자(sender))
      feeLabel: 'No fee',
    };
    router.push({
      pathname: `/payment/VerificationPage`,
      params: {
        successRoute: '/transfer/TransferFinishPage',
        successPayload: encodeURIComponent(JSON.stringify(finishParams)),
      },
    });
  };

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
      <DetailLayout buttonText="Next" onPress={handleNext} paddingBottom={20}>
        {/* 상단: from 로고 → 애니메이션 → to 로고 */}
        <View className="mt-20 items-center">
          <View className="flex-row items-center">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-grayBackground">
              {fromLogoUri ? (
                isSvgUri(fromLogoUri) ? (
                  <SvgUri uri={fromLogoUri} width={22} height={22} />
                ) : (
                  <Image
                    source={{ uri: fromLogoUri }}
                    style={{ width: 22, height: 22 }}
                    resizeMode="contain"
                  />
                )
              ) : null}
            </View>

            <View style={{ width: 56, alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View
                style={{ flexDirection: 'row', alignItems: 'center', transform: [{ translateX }] }}
              >
                {[0, 1, 2].map((i) => (
                  <Animated.View key={i} style={{ opacity: arrowOpacity[i], marginHorizontal: 1 }}>
                    <Entypo name="chevron-right" size={18} color="#9CA3AF" />
                  </Animated.View>
                ))}
              </Animated.View>
            </View>

            <View className="h-14 w-14 items-center justify-center rounded-full bg-grayBackground">
              {toLogoUri ? (
                isSvgUri(toLogoUri) ? (
                  <SvgUri uri={toLogoUri} width={22} height={22} />
                ) : (
                  <Image
                    source={{ uri: toLogoUri }}
                    style={{ width: 22, height: 22 }}
                    resizeMode="contain"
                  />
                )
              ) : null}
            </View>
          </View>
        </View>

        {/* 본문: 금액/수취정보 */}
        <View className="mt-10 items-center px-8">
          <Text className="title-xl-bold">
            To{' '}
            {holderLoading
              ? 'Checking...'
              : holderError
                ? 'Recipient'
                : resolvedToName || 'Recipient'}
          </Text>

          <Text className="mt-2 title-lg-medium">
            Sending <Text className="title-xl-bold">{prettyAmount}</Text> KRW
          </Text>

          <View className="mt-3 flex-row items-center">
            <Text className="text-grayText body-xs-medium">{resolvedBankName}</Text>
            {resolvedBankName ? <Text className="mx-2 text-grayText">·</Text> : null}
            <Text className="text-grayText body-xs-medium">{prettyAcct}</Text>
          </View>

          {/* 받는 계좌 표기(QuickChip) */}
          <View className="mt-4">
            <QuickChip
              label={receiverMemo ? `Sender ${receiverMemo}` : 'Sender: '}
              onPress={() => setMemoOpen(true)}
              className="bg-grayBackground"
              textClassName="body-xs-medium text-grayText"
            />
          </View>
        </View>

        {/* 출금 계좌 정보 */}
        <View className="mb-2 mt-20 px-6">
          <View className="flex-row items-center justify-between  gap-1">
            <Text className="text-grayText body-sm-medium">From account</Text>
            <View className={'flex flex-row items-center gap-1'}>
              <Text className="max-w-[200px] body-sm-bold" numberOfLines={1}>
                {fromAcctLabel ?? 'My Account'}
              </Text>
              <Text className="body-sm-bold ">{fromAcctLast4 ? `(${fromAcctLast4})` : ''}</Text>
            </View>
          </View>
        </View>
      </DetailLayout>

      {/* 메모 입력 모달 */}
      <RecipientMemoModal
        visible={memoOpen}
        title="Edit Sender Name"
        maxLength={50}
        initialValue={receiverMemo}
        onClose={() => setMemoOpen(false)}
        onDone={(v) => {
          setReceiverMemo(v.trim());
          setMemoOpen(false);
        }}
      />
    </SafeAreaView>
  );
}
