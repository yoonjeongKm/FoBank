// features/transfer/page/TransferCheckPage.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, ImageSourcePropType, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import { Entypo } from '@expo/vector-icons';
import QuickChip from '../components/QuickChip';
import RecipientMemoModal from './RecipientMemoModal';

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
  toName?: string;
  fromName?: string;        // 필요하면 사용
  toBankName?: string;
  toAcctNo?: string;
  toLogo?: string;          // 문자열 URI
  fromLogo?: string;        // 문자열 URI
  fromAcctLabel?: string;
  fromAcctLast4?: string;
};

export default function TransferCheckScreen() {
  // ✅ 한 번만 구조분해 + 충돌 방지를 위해 별칭 사용(선택)
  const {
    amount: amountParam,
    toName,
    fromName, // 필요 시 사용
    toBankName,
    toAcctNo,
    toLogo,
    fromLogo,
    fromAcctLabel,
    fromAcctLast4,
  } = useLocalSearchParams<Partial<CheckPageParams>>();

  const prettyAmount = useMemo(() => formatKRW(amountParam), [amountParam]);
  const prettyAcct = useMemo(() => formatAcctNo(toAcctNo), [toAcctNo]);

  const toLogoSource: ImageSourcePropType | undefined = toLogo ? { uri: toLogo } : undefined;
  const fromLogoSource: ImageSourcePropType | undefined = fromLogo ? { uri: fromLogo } : undefined;

  // 받는 계좌 표기(메모)
  const [memoOpen, setMemoOpen] = useState(false);
  const [receiverMemo, setReceiverMemo] = useState(fromName ?? '');

  // ↪ 화살표 애니메이션
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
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

  const handleNext = () => {
    const finishParams = {
    amount:amountParam,          // '10000' 같은 문자열
    toName,
    toBankName,
    toAcctNo,
    fromAcctLabel,
    fromAcctLast4,
    memo: receiverMemo ?? '',  // 받는 계좌 표기 (발신자(sender))
    feeLabel: '면제',
  };
    router.push( {pathname:`/payment/VerificationPage`,
        params: {  successRoute: encodeURIComponent('/transfer/TransferFinishPage'),
      successPayload: encodeURIComponent(JSON.stringify(finishParams)),},
    });
  };

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
      <DetailLayout buttonText="Next" onPress={handleNext} paddingBottom={20} >
        {/* 상단: from 로고 → 애니메이션 → to 로고 */}
        <View className="mt-20 items-center">
          <View className="flex-row items-center">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-grayBackground">
              {fromLogoSource ? (
                <Image source={fromLogoSource} style={{ width: 22, height: 22 }} resizeMode="contain" />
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
              {toLogoSource ? (
                <Image source={toLogoSource} style={{ width: 22, height: 22 }} resizeMode="contain" />
              ) : null}
            </View>
          </View>
        </View>

        {/* 본문: 금액/수취정보 */}
        <View className="mt-10 items-center px-8">
          <Text className="title-xl-bold">To {toName ?? 'Recipient'}</Text>

          <Text className="mt-2 title-lg-medium">
            Sending <Text className="title-xl-bold">{prettyAmount}</Text> KRW
          </Text>

          <View className="mt-3 flex-row items-center">
            <Text className="body-xs-medium text-grayText">{toBankName ?? ''}</Text>
            {toBankName ? <Text className="mx-2 text-grayText">·</Text> : null}
            <Text className="body-xs-medium text-grayText">{prettyAcct}</Text>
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
        <View className="mt-20 mb-2 px-6">
          <View className="flex-row items-center justify-between">
            <Text className="body-sm-medium text-grayText">From account</Text>
            <Text className="body-sm-bold ">
              {(fromAcctLabel ?? '내 국민 계좌')} {fromAcctLast4 ? `(${fromAcctLast4})` : ''}
            </Text>
          </View>
        </View>
      </DetailLayout>

      {/* 메모 입력 모달 */}
      <RecipientMemoModal
        visible={memoOpen}
        title="Edit Sender Name"
        maxLength={10}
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
