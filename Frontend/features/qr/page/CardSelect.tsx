import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { Dimensions, FlatList, Image, Pressable, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/features/shared/components/ui/button/Button';

import { useMyCardList } from '../hooks/useCardQuery';
import type { CardInfo } from '../types/card/mycard';
import { requirePinVerificationPayload } from '@/features/shared/utils/authRedirect';
import { useAuthStore } from '@/features/shared/store/authStore';
import { FontAwesome } from '@expo/vector-icons';

export default function CardSelect() {
  const { width: SW } = Dimensions.get('window');
  const insets = useSafeAreaInsets();

  const GAP = 12;
  const CARD_W = Math.round(SW * 0.78);
  const SIDE_PAD = Math.max(0, Math.round((SW - CARD_W) / 2));
  const ITEM_SIZE = CARD_W + GAP;
  const BUTTON_H = 56;

  const { mchtUniqueNo, mchtNm, cardTxntBalance } = useLocalSearchParams<{
    mchtUniqueNo?: string;
    mchtNm?: string;
    cardTxntBalance?: string;
  }>();

  const amount = useMemo(
    () => (cardTxntBalance ? parseInt(String(cardTxntBalance), 10) || 0 : 0),
    [cardTxntBalance],
  );

  const listRef = useRef<FlatList<CardInfo>>(null);

  const { data: apiData, isLoading, error, refetch } = useMyCardList();


  const mainCardId = useAuthStore((s) => s.user?.primaryCardId);

  // apiData → 배열 보장
  const rawList: CardInfo[] = useMemo(() => {
    if (!apiData) return [];
    if (Array.isArray(apiData)) return apiData as CardInfo[];
    return (apiData.cardList ?? []) as CardInfo[];
  }, [apiData]);

  const cards = useMemo<CardInfo[]>(() => rawList, [rawList]); 

  // 주카드 먼저 + 나머지 기존 순서 유지(안정적 파티션)
  const orderedCards = useMemo<CardInfo[]>(() => {
    if (!cards.length || !mainCardId) return cards;
    const mid = String(mainCardId);
    const primary = cards.filter((c) => String(c.cardId) === mid);
    const others  = cards.filter((c) => String(c.cardId) !== mid);
    return [...primary, ...others];
  }, [cards, mainCardId]);

  const [selectedCardNo, setSelectedCardNo] = useState<string | null>(null);

  // 목록/주카드가 바뀌면 항상 첫 카드로 동기화
  useEffect(() => {
    const first = orderedCards[0];
    if (first && first.cardNo !== selectedCardNo) {
      setSelectedCardNo(first.cardNo);
    }
  }, [orderedCards, selectedCardNo]);

  const maskCard = (no?: string) => (no ? `**** **** **** ${no.slice(-4)}` : '');

  // 스냅 정밀도/성능
  const getItemLayout = (_: any, index: number) => ({
    length: ITEM_SIZE,
    offset: ITEM_SIZE * index,
    index,
  });

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const oc = orderedCards; 
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / ITEM_SIZE);
    const clamped = Math.max(0, Math.min(index, oc.length - 1));
    const center = oc[clamped];
    if (center && center.cardNo !== selectedCardNo) setSelectedCardNo(center.cardNo);
  };

  if (isLoading && orderedCards.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="p-6">
          <View className="h-40 rounded-2xl bg-neutral-200" />
          <View className="mt-4 h-6 w-40 rounded-md bg-neutral-200" />
          <View className="mt-2 h-4 w-32 rounded-md bg-neutral-200" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white px-8">
        <Text className="title-md-bold mb-2">카드 목록을 불러오지 못했어요</Text>
        <Pressable onPress={() => refetch()} className="rounded-xl bg-blue-600 px-4 py-2">
          <Text className="text-white body-md-bold">다시 시도</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (orderedCards.length === 0) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white px-8">
        <Text className="title-md-bold mb-3">등록된 결제 카드가 없어요</Text>
        <Pressable onPress={() => router.push('/')} className="rounded-xl bg-blue-600 px-4 py-2">
          <Text className="text-white body-md-bold">카드 추가하기</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View
        className="flex-1"
        style={{ paddingTop: 12, paddingBottom: BUTTON_H + insets.bottom + 16 }}
      >
        <View className="flex-1 items-center justify-center">
          {/* 카드 섹션 */}
          <View className="w-full">
            <FlatList
              ref={listRef}
              data={orderedCards}
              horizontal
              keyExtractor={(item) => String(item.cardId)}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: SIDE_PAD }}
              ItemSeparatorComponent={() => <View style={{ width: GAP }} />}
              decelerationRate="fast"
              snapToAlignment="start"
              snapToInterval={ITEM_SIZE}
              getItemLayout={getItemLayout}
              onMomentumScrollEnd={onMomentumScrollEnd}
              overScrollMode="never"
              bounces={false}
              alwaysBounceHorizontal={false}
              renderItem={({ item, index }) => (
                <Pressable
                  onPress={() => {
                    listRef.current?.scrollToOffset({ offset: ITEM_SIZE * index, animated: true });
                    setSelectedCardNo(item.cardNo);
                  }}
                  className="bg-white"
                  style={{ width: CARD_W }}
                >
                  {/* 카드 텍스트: 이미지 '위쪽'에 노출 */}
                  <View className="mb-3 items-center px-2">
                    {/* 닉네임 + 별을 가로 정렬 */}
                    <View className="flex-row items-center">
                      <Text className="body-md-bold" numberOfLines={1}>
                        {item.cardNick || 'my card'}
                      </Text>

                      {String(item.cardId) === String(mainCardId) && (
                        <FontAwesome
                          name="star"
                          size={16}
                          color="gold"
                          style={{ marginLeft: 4 }}
                        />
                      )}
                    </View>

                    {/* 카드번호 */}
                    <Text className="text-customGray1">{maskCard(item.cardNo)}</Text>
                  </View>

                  {/* 카드 이미지 */}
                  <View
                    className="overflow-hidden rounded-2xl bg-gray-100"
                    style={{ height: Math.round(CARD_W * 0.6) }}
                  >
                    {item.cardPrdImgUrl ? (
                      <Image
                        source={{ uri: item.cardPrdImgUrl }}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="flex-1 items-center justify-center">
                        <Text className="text-gray-500">No Image</Text>
                      </View>
                    )}
                  </View>
                </Pressable>
              )}
            />
          </View>

          <View className="mb-8 mt-12 items-center px-6">
            <Text className="text-center title-xl-bold">
              {' '}
              {mchtNm ?? 'No Matched'} {amount.toLocaleString('ko-KR')}KRW
            </Text>
            <Text className="mt-2 text-center text-gray-600 title-xl-regular">
              Proceed with payment?
            </Text>
          </View>
        </View>
      </View>

      {/* 하단 버튼: 안전영역 고려해 고정 */}
      <View
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: insets.bottom + 12,
        }}
      >
        <View className="w-full flex-row items-center">
          <Button
            onPress={() => router.replace('/(tabs)/qr/QrPage')}
            size="sm"
            variant="secondary"
            className="mr-2 h-12 flex-1"
          >
            <Text className="text-white body-md-bold">Cancel</Text>
          </Button>
          <Button
            onPress={async () => {
              if (!selectedCardNo) return;
              const selected = orderedCards.find((c) => c.cardNo === selectedCardNo);
              if (!selected) return;

              const payload = {
                cardNo: selected.cardNo,
                mchtUniqueNo: String(mchtUniqueNo ?? ''),
                cardTxntBalance: String(amount),
                cvc: selected.cvc,
                autoPay: 'true',
                cardNick: selected.cardNick,
              };


              try {
                await requirePinVerificationPayload<any>('/payment/PayCompletePage', payload);
              } catch (error) {
                console.error('❌ requirePinVerificationPayload 오류:', error);
              }
            }}
            size="sm"
            className="ml-2 h-12 flex-1"
          >
            <Text className="text-white body-md-bold">Pay</Text>
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
