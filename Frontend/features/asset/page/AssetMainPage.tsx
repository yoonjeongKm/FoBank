import { AntDesign, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { dummyAccountList } from '@/features/asset/api/accountData.mock';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import { useMyAssetList } from '@/features/asset/hooks/useAccountQuery';
import type { Accounts } from '@/features/asset/types/account/myAcct.model';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import Section from '@/features/shared/components/layout/section/Section';
import SettingModal from '@/features/shared/components/layout/SettingModal';

const totalBalance = dummyAccountList.totalBalance.toLocaleString('ko-KR');

const BankLogo = ({ url }: { url: string | null }) => {
  const [svgXml, setSvgXml] = useState<string | null>(null);

  useEffect(() => {
    const loadSvg = async () => {
      if (url && url.endsWith('.svg')) {
        try {
          const res = await fetch(url);
          const text = await res.text();
          setSvgXml(text);
        } catch (err) {
          console.error('SVG 로드 실패:', err);
        }
      }
    };
    loadSvg();
  }, [url]);

  if (!url) return <Text>No Image</Text>;

  if (url.endsWith('.svg')) {
    return svgXml ? <SvgXml xml={svgXml} width={40} height={40} /> : <Text>Loading...</Text>;
  }

  return <Image source={{ uri: url }} style={{ width: 40, height: 40, resizeMode: 'contain' }} />;
};

export default function AssetMainPage() {
  const [isMenuModalVisible, setIsMenuModalVisible] = useState(false);
  const closeMenuModal = () => setIsMenuModalVisible(false);

  const { data, isLoading, isError } = useMyAssetList({}, {});

  return (
    <SafeAreaView className={'flex-1 bg-white'} edges={['top']}>
      <ScrollView>
        {/* 헤더 */}
        <MainHeader
          mainTitle={<Text className={'title-xl-bold'}>Assets</Text>}
          icon={
            <Pressable onPress={() => setIsMenuModalVisible(true)}>
              <FontAwesome5 name="ellipsis-h" size={24} />
            </Pressable>
          }
          onPress={() => router.push('/test/TestPage')}
        />

        {/* 자산 개요 */}
        <Section title={'My Overview'}>
          <Text className={'text-customGray1 body-md-bold'}>Net Assets of Hong Gil-dong</Text>
          <Text className={'text-primaryBlue1 title-xl-bold'}>{totalBalance} KRW</Text>
        </Section>

        {/*  Account Section */}
        <Section
          title={'Account'}
          titleStyleClassName={'text-customGray1 body-md-bold border-b border-customGray1 py-1'}
          titleTextClassName={'text-customGray1 body-md-bold'}
          rightIcon={
            <Pressable onPress={() => router.push('/asset/my-account/MyAccountPage')}>
              <AntDesign name={'right'} />
            </Pressable>
          }
          className={'pt-2'}
        >
          <View className={'flex gap-2 py-3'}>
            {data?.accounts.accounts.slice(0, 5).map((account: Accounts) => (
              <Pressable
                key={account.acctNo}
                onPress={() =>
                  router.push({
                    pathname: '/asset/my-account-detail/[id]',
                    params: { id: account.acctNo.toString() },
                  })
                }
              >
                <MyAssetItem
                  image={<BankLogo url={account.bank?.bankLogoUrl ?? null} />}
                  title={account.acctPrdNmEn}
                  amount={`${Number(account.acctBalance).toLocaleString('ko-KR')} KRW`}
                />
              </Pressable>
            ))}
          </View>
        </Section>

        {/*  Card Section */}
        <Section
          title={'Card'}
          titleStyleClassName={'text-customGray1 body-md-bold border-b border-customGray1 py-1'}
          titleTextClassName={'text-customGray1 body-md-bold'}
          rightIcon={
            <Pressable onPress={() => router.push('/asset/my-card/MyCardPage')}>
              <AntDesign name={'right'} />
            </Pressable>
          }
          className={'pt-2'}
        >
          {data?.cards.cardList.slice(0, 5).map((card) => (
            <Pressable
              key={card.cardNo}
              onPress={() =>
                router.push({
                  pathname: '/asset/my-card-detail/[id]',
                  params: { id: card.cardNo.toString() },
                })
              }
            >
              <MyAssetItem
                image={
                  <Image
                    source={{ uri: card.cardPrdImgUrl! }}
                    style={{ width: 40, height: 80, resizeMode: 'contain' }}
                  />
                }
                title={card.cardNick}
                amount={card.wthdDate}
                className={'ml-2'}
              />
            </Pressable>
          ))}
        </Section>
      </ScrollView>

      {/* 자산 연결 모달 */}
      <SettingModal
        isVisible={isMenuModalVisible}
        onClose={closeMenuModal}
        setTitle={'자산 연결하기'}
      >
        {/* 계좌 연결 */}
        <Pressable
          onPress={() => {
            setIsMenuModalVisible(false);
            router.push({
              pathname: '/payment/VerificationPage',
              params: {
                successRoute: '/asset/my-account-link/MyAccountLinkPage',
                from: 'tabs',
              },
            });
          }}
        >
          <View className="py-3">
            <Text>계좌 연결하기</Text>
          </View>
        </Pressable>

        {/* 카드 연결 */}
        <Pressable
          onPress={() => {
            setIsMenuModalVisible(false);
            router.push({
              pathname: '/payment/VerificationPage',
              params: {
                successRoute: '/asset/my-card-link/MyCardLinkPage',
                from: 'tabs',
              },
            });
          }}
        >
          <View className="py-3">
            <Text>카드 연결하기</Text>
          </View>
        </Pressable>
      </SettingModal>
    </SafeAreaView>
  );
}
