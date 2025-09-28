import { Image, ScrollView, Text, View, Pressable } from 'react-native';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { router, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import AgreementModal from '@/features/user/components/layout/AgreementModal';
import { useSignupStore } from '@/features/user/store/useSignupStore';

import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import BankLogo from '@/features/asset/components/ui/BankLogo';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import { useAvailableAccountList } from '@/features/asset/hooks/useAccountQuery';
import { useAvailableLinkCardList } from '@/features/asset/hooks/useCardQuery';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import { getAgreementList } from '@/features/user/api/agreement.api';
import { useLinkAllAssets } from '@/features/user/hooks/useLinkAllAssets';
import { useAuthStore } from '@/features/shared/store/authStore';

export default function ConnectAllAssetsPage() {
  const [isAgreementVisible, setAgreementVisible] = useState(false);
  const pathname = usePathname();

  // 👉 Zustand store
  const agreements = useSignupStore((s) => s.agreements);
  const setAgreements = useSignupStore((s) => s.setAgreements);
  const toggleAgreement = useSignupStore((s) => s.toggleAgreement);
  const toggleAllAgreements = useSignupStore((s) => s.toggleAllAgreements);

  // 👉 약관 목록 조회
  const { data } = useQuery({
    queryKey: ['asset'],
    queryFn: () => getAgreementList(),
  });
  useEffect(() => {
    console.log('accessToken', useAuthStore.getState().accessToken);
  }, []);

  useEffect(() => {
    if (data && data.length > 0) {
      setAgreements(
        data.map((a) => {
          const prefix = a.agrmCode.split('_')[0];
          const [title, ...rest] = a.agrmContent.split('Agree');
          const content = rest.join('Agree').trim();

          return {
            ...a,
            prefix,
            title: title.trim(),
            content,
            isAgreed: false,
            agreedAt: '',
          };
        }),
      );
    }
  }, [data, setAgreements]);

  // 👉 계좌 / 카드 데이터
  const {
    data: accounts,
    isLoading: isAccountsLoading,
    isError: isAccountsError,
  } = useAvailableAccountList();

  const {
    data: cards,
    isLoading: isCardsLoading,
    isError: isCardsError,
  } = useAvailableLinkCardList();

  // 👉 연동 훅 (계좌+카드 동시에)
  const { mutateAsync: linkAllAssets, isPending: isLinking } = useLinkAllAssets();

  // 👉 실행 함수
  const handleLinkAll = async () => {
    try {
      console.log('🚀 자산 연동 버튼 클릭됨');
      const result = await linkAllAssets();
      console.log('✅ 연동 완료:', result);

      if (result.hasPartialSuccess) {
        alert(result.successMessage);
      }

      router.replace('/');
    } catch (err) {
      console.error('❌ 연동 실패:', err);
      alert(`자산 연동 중 오류가 발생했습니다: ${err}`);
    } finally {
      setAgreementVisible(false);
    }
  };

  // 👉 새로고침 함수
  const handleRefresh = () => {
    // @ts-ignore
    router.replace(pathname);
  };

  return (
    <DetailLayout buttonText="Open Agreement" onPress={() => setAgreementVisible(true)}>
      <View className="mx-6 my-4 flex-row items-center justify-between">
        <Text className="title-xl-bold">Available Assets to Link</Text>
        <Pressable onPress={handleRefresh}>
          <Ionicons name="sync-outline" size={22} color="#4A4A4A" />
        </Pressable>
      </View>

      <ScrollView className="mb-2 flex-1 px-4">
        {/* Accounts Section */}
        <View
          className="mb-6 flex-1 rounded-3xl bg-white p-6 shadow-sm"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <Text className="mb-3 text-lg font-bold text-gray-900">Accounts</Text>

          {isAccountsLoading ? (
            <IsLoading />
          ) : isAccountsError ? (
            <IsError content="Failed to load accounts. Please try again." />
          ) : // @ts-ignore
          !accounts || accounts.length === 0 ? (
            <IsError content="No accounts available." />
          ) : (
            <View className="gap-3">
              {accounts.map((account) => (
                <MyAssetItem
                  key={account.acctNo}
                  image={<BankLogo url={account.bankLogoUrl ?? null} size={40} />}
                  title={account.acctPrdNmEn}
                  className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
                />
              ))}
            </View>
          )}
        </View>

        {/* Cards Section */}
        <View
          className="mb-6 rounded-3xl bg-white p-6 shadow-sm"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <Text className="mb-3 text-lg font-bold text-gray-900">Cards</Text>

          {isCardsLoading ? (
            <IsLoading />
          ) : isCardsError ? (
            <IsError content="Failed to load cards. Please try again." />
          ) : !cards || cards.length === 0 ? (
            <IsError content="No cards available." />
          ) : (
            <View className="gap-3">
              {cards.map((c) => (
                <MyAssetItem
                  key={c.cardNo}
                  image={
                    <Image
                      source={{ uri: c.cardPrdImgUrl }}
                      style={{ width: 60, height: 40, resizeMode: 'contain' }}
                    />
                  }
                  title={c.cardName}
                  className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 안내 Section */}
      <View
        className="mx-4 rounded-3xl bg-white p-6"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        <View className="mb-8">
          <Text className="title-md-bold mb-2">Connect All Your Assets</Text>
          <Text className="text-customGray1 body-sm-regular">
            See all your accounts and cards in one place. No more switching apps — check balances
            and spending at a glance.
          </Text>
        </View>

        <View className="mb-8">
          <Text className="title-md-bold mb-2">Personalized for You</Text>
          <Text className="text-customGray1 body-sm-regular">
            Link your salary, savings, and daily accounts. We’ll help you manage smarter with
            recommendations that fit your lifestyle.
          </Text>
        </View>

        <View>
          <Text className="title-md-bold mb-3">Smart Tips</Text>
          <View className="rounded-xl bg-customGray3 p-4">
            <Text className="mb-1 text-customGray1 body-xs-regular">
              • Keep track of all your balances in one view.
            </Text>
            <Text className="mb-1 text-customGray1 body-xs-regular">
              • Separate spending and saving to stay on budget.
            </Text>
            <Text className="text-customGray1 body-xs-regular">
              • Automate transfers and build savings effortlessly.
            </Text>
          </View>
        </View>
      </View>

      {/* 약관 모달 */}
      <ModalBottom
        isVisible={isAgreementVisible}
        onClose={() => setAgreementVisible(false)}
        title="Terms Agreement"
      >
        <AgreementModal
          agreements={agreements}
          onChange={toggleAgreement}
          onChangeAll={toggleAllAgreements}
          onComplete={() => setAgreementVisible(false)}
          filterPrefixes={['ASSET']}
          onPress={handleLinkAll}
        />
      </ModalBottom>
    </DetailLayout>
  );
}
