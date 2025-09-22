import React, { useCallback, useMemo, useState } from 'react';
import { Text, View, Pressable, ImageSourcePropType, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import { Keypad } from '@/features/shared/components/layout/KeyPad';
import QuickChip from '../components/QuickChip';
import AccountsSheet from './AccountSheet';
import BankChooseModal, { BankItem } from './BankChooseModal';
import AccountInputModal, { AccountInputBank } from './AccountInputModal';

/** ---------- 금액 포맷 ---------- */
const formatKRW = (raw: string) => {
  if (!raw) return '0';
  const onlyDigits = raw.replace(/\D/g, '');
  const normalized = onlyDigits.replace(/^0+/, '') || '0';
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

/** ---------- 타입 ---------- */
export type TransferAccountItem = {
  id: string;
  bankLogoUrl?: string | ImageSourcePropType;
  bankName?: string;
  acctNick: string;
  acctNo: string;
  logoSize?: number;
  bankCode: string;
};

/** ---------- 목업 데이터 ---------- */
export const MOCK_ACCOUNTS: TransferAccountItem[] = [
  {
    id: '1',
    bankLogoUrl: require('../../../assets/png/mockAccountImage.png'),
    acctNick: '생활비 계좌',
    acctNo: '0016 1746 4838 792',
    logoSize: 30,
    bankCode: '030',
    bankName: '한국은행'
  },
  {
    id: '2',
    bankLogoUrl: require('../../../assets/png/mockAccountImage.png'),
    acctNick: '월급통장',
    acctNo: '0023 4567 8912 345',
    logoSize: 30,
    bankCode: '039',
    bankName: '국민은행'
  },
  {
    id: '3',
    bankLogoUrl: require('../../../assets/png/mockAccountImage.png'),
    acctNick: '적금통장',
    acctNo: '0039 8765 4321 000',
    logoSize: 30,
    bankCode: '034',
    bankName: '농협은행'
  },
];

const BANKS: BankItem[] = [
  {
    id: 'kb',
    name: 'KyongNam',
    logo: require('../../../assets/png/mockAccountImage.png'),
    code: '001',
  },
  {
    id: 'nh',
    name: 'NH농협',
    logo: require('../../../assets/png/mockAccountImage.png'),
    code: '002',
  },
  {
    id: 'sb',
    name: '저축은행',
    logo: require('../../../assets/png/mockAccountImage.png'),
    code: '003',
  },
  {
    id: 'wr',
    name: '우리은행',
    logo: require('../../../assets/png/mockAccountImage.png'),
    code: '001',
  },
  {
    id: 'sh',
    name: '신한은행',
    logo: require('../../../assets/png/mockAccountImage.png'),
    code: '002',
  },
  {
    id: 'hn',
    name: '하나은행',
    logo: require('../../../assets/png/mockAccountImage.png'),
    code: '003',
  },
];

/** ---------- 화면 ---------- */
export default function TransferScreen() {
  // 금액
  const [balance] = useState<number>(2_450_000);
  const [amountRaw, setAmountRaw] = useState('');
  const amountDisplay = useMemo(() => formatKRW(amountRaw), [amountRaw]);
  const amountNum = useMemo(() => Number(amountRaw || '0'), [amountRaw]);
  const exceeds = amountNum > balance;
  const isAmountEmpty = amountRaw.length === 0;
  const hasInput = amountRaw.length > 0;

  // 수취인 선택
  const [recipient, setRecipient] = useState<TransferAccountItem | null>(null);
  const [recipientOpen, setRecipientOpen] = useState(false);
  const openRecipient = useCallback(() => setRecipientOpen(true), []);
  const closeRecipient = useCallback(() => setRecipientOpen(false), []);
  const handleSelect = useCallback((item: TransferAccountItem) => setRecipient(item), []);

  // 은행 선택 → 계좌 입력
  const [bankOpen, setBankOpen] = useState(false);
  const openBank = useCallback(() => setBankOpen(true), []);
  const closeBank = useCallback(() => setBankOpen(false), []);

  const [acctOpen, setAcctOpen] = useState(false);
  const [pickedBank, setPickedBank] = useState<AccountInputBank | null>(null);

  const handleOpenBankModal = useCallback(() => {
    closeRecipient();
    setTimeout(() => openBank(), 10);
  }, [closeRecipient, openBank]);

  const handlePickBank = useCallback(
    (b: BankItem) => {
      const bank: AccountInputBank = { id: b.id, name: b.name, logo: b.logo, code: b.code };
      setPickedBank(bank);
      closeBank();
      setTimeout(() => setAcctOpen(true), 10);
    },
    [closeBank],
  );

  const handleConfirmAccount = useCallback(
    ({ bank, accountNo }: { bank: AccountInputBank; accountNo: string }) => {
      setAcctOpen(false);
      setRecipient({
        id: `manual-${bank.id}-${accountNo}`,
        bankLogoUrl: bank.logo,
        acctNick: bank.name,
        acctNo: accountNo,
        logoSize: 30,
        bankCode: bank.code ?? '',
      });
    },
    [],
  );

  // 키패드
  const MAX_LEN = 9;
  const onNumberPress = useCallback((digit: string) => {
    if (!/^\d$/.test(digit)) return;
    setAmountRaw((prev) => {
      if (prev.length >= MAX_LEN) return prev;
      const next = (prev + digit).replace(/^0+/, '');
      return next || '0';
    });
  }, []);
  const onBackspace = useCallback(() => {
    setAmountRaw((prev) => (prev.length <= 1 ? '' : prev.slice(0, -1)));
  }, []);
  const handleQuickAdd = useCallback((plus: number) => {
    setAmountRaw((prev) => String(Number(prev || '0') + plus));
  }, []);
  
  const toUri = (src?: string | ImageSourcePropType) =>
  typeof src === 'string' ? src : src ? Image.resolveAssetSource(src).uri : '';
  // Next
  const goNext = useCallback(() => {
  if (isAmountEmpty || !recipient || exceeds) return;

  // from / to 로고를 문자열 URI로 변환
  const fromLogo = toUri(require('../../../assets/png/mockAccountImage.png'));
  const toLogo   = toUri(recipient.bankLogoUrl);

  router.push({
    pathname: '/transfer/TransferCheckPage', // 파일이 app/transfer/TransferCheckPage.tsx에 있어야 이 경로가 맞습니다!
    params: {
      amount: amountRaw,
      toName: '김도현',
      fromName:'권주현', //보내는 사람(from)
      toBankName: recipient.bankName,
      toAcctNo: recipient.acctNo,
      toLogo,           // 문자열 URI만 전달
      fromLogo,         // (선택) 출금 계좌 로고도 같이 넘기면 상단 원 두 개 모두 표시 가능
      fromAcctLabel: '내 국민 계좌', //보내는 사람 계좌 acctNick
      fromAcctLast4: '0464',  //보내는 사람 계좌번호 끝 4자리
    },
  });
}, [isAmountEmpty, recipient, exceeds, amountRaw]);

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
      <DetailLayout buttonText="Next" onPress={goNext}>
        {/* From / To */}
        <View className="mt-4 gap-2 px-6 pb-4 pt-2">
          <View className="flex-row items-center justify-between">
            <Text className="body-xxs-medium">From</Text>
            <QuickChip
              logo={require('../../../assets/png/mockAccountImage.png')}
              label="Checking Account"
              backNum="0645"
              className="bg-grayBackground"
            />
          </View>

          <View className="flex-row items-center justify-between">
            <Text className="body-xxs-medium">To</Text>
            <QuickChip
              logo={recipient?.bankLogoUrl}
              label={recipient ? recipient.acctNick : 'Select Recipient Account'}
              backNum={recipient ? recipient.acctNo.slice(-4) : undefined}
              onPress={openRecipient}
              textClassName={`body-xxs-medium ${recipient ? 'text-neutral-900' : 'text-neutral-400'}`}
              className="bg-grayBackground"
            />
          </View>
        </View>

        {/* 금액 박스 */}
        <View className="mx-4 mt-20 bg-white px-6 py-4">
          {!hasInput ? (
            <Text className="text-grayText display-xxl-bold">Enter Amount</Text>
          ) : (
            <Text className={`display-xxl-bold ${exceeds ? 'text-errorColor' : 'text-black'}`}>
              {amountDisplay} KRW
            </Text>
          )}
          <Text className="mt-3 text-grayText body-xs-medium">
            Balance: {formatKRW(String(balance))} KRW
          </Text>
          {exceeds && (
            <Text className="mt-2 text-errorColor body-xs-medium">
              Amount exceeds available balance.
            </Text>
          )}
        </View>

        {/* spacer */}
        <View className="flex-1" />

        {/* QuickChip + Keypad */}
        <View className="mt-20 px-6 pb-6">
          <View className="mb-4 flex-row flex-wrap justify-center gap-2">
            <QuickChip
              label="+1K KRW"
              onPress={() => handleQuickAdd(1_000)}
              className="bg-grayBackground"
            />
            <QuickChip
              label="+10K KRW"
              onPress={() => handleQuickAdd(10_000)}
              className="bg-grayBackground"
            />
            <QuickChip
              label="+50K KRW"
              onPress={() => handleQuickAdd(50_000)}
              className="bg-grayBackground"
            />
            <QuickChip
              label="+100K KRW"
              onPress={() => handleQuickAdd(100_000)}
              className="bg-grayBackground"
            />
          </View>

          <View className="bg-white pt-2">
            <Keypad
              onNumberPress={onNumberPress}
              onBackspace={onBackspace}
              showShuffle={false}
              autoShuffle={false}
              includeZeroInShuffle={false}
              disabled={false}
              className="px-6 pb-6"
            />
          </View>
        </View>
      </DetailLayout>

      {/* 수취인 시트 */}
      <AccountsSheet
        visible={recipientOpen}
        onClose={closeRecipient}
        title="My Accounts"
        data={MOCK_ACCOUNTS}
        snapPoints={['75%']}
        onSelect={handleSelect}
        footer={
          <Pressable
            onPress={handleOpenBankModal}
            className="items-center rounded-xl border border-grayText py-4 active:opacity-80"
            accessibilityRole="button"
          >
            <Text className="text-grayText body-sm-medium">Enter account number manually</Text>
          </Pressable>
        }
      />

      {/* 은행 선택 모달 */}
      <BankChooseModal
        visible={bankOpen}
        onClose={closeBank}
        title="Select financial institution"
        data={BANKS}
        onSelect={handlePickBank}
        snapPoints={['75%']}
      />

      {/* 계좌번호 입력 모달 */}
      {pickedBank && (
        <AccountInputModal
          visible={acctOpen}
          onClose={() => setAcctOpen(false)}
          bank={pickedBank}
          onConfirm={handleConfirmAccount}
          onChangeBank={() => {
            setAcctOpen(false);
            setTimeout(() => openBank(), 10);
          }}
          snapPoints={['75%']}
        />
      )}
    </SafeAreaView>
  );
}
