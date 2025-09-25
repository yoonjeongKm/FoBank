import React, { useEffect, useMemo, useRef, useState } from "react";
import { Dimensions, FlatList, Image, NativeScrollEvent, NativeSyntheticEvent, Pressable, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "@/features/shared/components/ui/button/Button";
import type { CardInfo } from "../types/card/mycard";
import { useMyCardList } from "../hooks/useCardQuery";

export default function CardSelect() {
  const { width: SW } = Dimensions.get("window");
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
  [cardTxntBalance]
);

  const listRef = useRef<FlatList<CardInfo>>(null);

  // 🔹 API 호출 (훅에서 바로 배열만 나오도록 select 해두면 더 깔끔)
  const { data: apiData, isLoading, isFetching, error, refetch } = useMyCardList();

  // 🔹 apiData가 페이지 객체라면 cardList를 꺼내서 배열 보장
  const rawList: CardInfo[] = useMemo(() => {
  if (!apiData) return [];
  // 배열인 경우
  if (Array.isArray(apiData)) return apiData as CardInfo[];
  // 페이지객체인 경우
  return (apiData.cardList ?? []) as CardInfo[];
}, [apiData]);

// 이후 .map은 rawList에 대해 수행
const cards = useMemo(() => {
  return rawList.map((c) => ({
    cardNo: c.cardNo,
    acctNo: c.acctNo,
    wthdDate: c.wthdDate,
    cardNick: c.cardNick,
    cvc: c.cvc,
    cardPrdImgUrl: c.cardPrdImgUrl,
  }));
}, [rawList]);

  const [selectedCardNo, setSelectedCardNo] = useState<string | null>(null);

  useEffect(() => {
    if (cards.length && !selectedCardNo) setSelectedCardNo(cards[0].cardNo);
  }, [cards, selectedCardNo]);

  const maskCard = (no?: string) => (no ? `**** **** **** ${no.slice(-4)}` : "");

  // 스냅 정밀도/성능
  const getItemLayout = (_: any, index: number) => ({
    length: ITEM_SIZE,
    offset: ITEM_SIZE * index,
    index,
  });

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / ITEM_SIZE);
    const clamped = Math.max(0, Math.min(index, cards.length - 1));
    const center = cards[clamped];
    if (center && center.cardNo !== selectedCardNo) setSelectedCardNo(center.cardNo);
  };

  if (isLoading && cards.length === 0) {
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
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-8">
        <Text className="title-md-bold mb-2">카드 목록을 불러오지 못했어요</Text>
        <Pressable onPress={() => refetch()} className="px-4 py-2 bg-blue-600 rounded-xl">
          <Text className="text-white body-md-bold">다시 시도</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (cards.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-8">
        <Text className="title-md-bold mb-3">등록된 결제 카드가 없어요</Text>
        <Pressable onPress={() => router.push("/")} className="px-4 py-2 bg-blue-600 rounded-xl">
          <Text className="text-white body-md-bold">카드 추가하기</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
     <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1" style={{ paddingTop: 12, paddingBottom: BUTTON_H + insets.bottom + 16 }}>
        <View className="flex-1 justify-center items-center">
          {/* 카드 섹션 */}
          <View className="w-full">
            <FlatList
              ref={listRef}
              data={cards}
              horizontal
              keyExtractor={(item) => item.cardNo}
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
                    listRef.current?.scrollToOffset({ offset: ITEM_SIZE * index, animated: true })
                    setSelectedCardNo(item.cardNo)
                  }}
                  className="bg-white"
                  style={{ width: CARD_W }}
                >
                  {/* 카드 텍스트: 이미지 '위쪽'에 노출 */}
                  <View className="items-center mb-3 px-2">
                    <Text className="body-md-bold" numberOfLines={1}>
                      {item.cardNick || "my card"}
                    </Text>
                    <Text className="text-customGray1">{maskCard(item.cardNo)}</Text>
                  </View>

                  {/* 카드 이미지 */}
                  <View
                    className="rounded-2xl overflow-hidden bg-gray-100"
                    style={{ height: Math.round(CARD_W * 0.6) }}
                  >
                    {item.cardPrdImgUrl ? (
                      <Image
                        source={{ uri: item.cardPrdImgUrl }}
                        style={{ width: "100%", height: "100%" }}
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

          <View className="items-center px-6 mt-12 mb-8">
            <Text className="title-xl-bold text-center"> {mchtNm ?? "No Matched"} {amount.toLocaleString("ko-KR")}KRW</Text>
            <Text className="title-xl-regular mt-2 text-center text-gray-600">Proceed with payment?</Text>
          </View>
        </View>
      </View>

      {/* 하단 버튼: 안전영역 고려해 고정 */}
      <View
        style={{
          position: "absolute",
          left: 16,
          right: 16,
          bottom: insets.bottom + 12,
        }}
      >
        <View className="w-full flex-row items-center">
          <Button onPress={() => router.back()} size="sm" variant="secondary" className="flex-1 h-12 mr-2">
            <Text className="body-md-bold text-white">Cancel</Text>
          </Button>
          <Button
            onPress={() => {
              if (!selectedCardNo) return
              const selected = cards.find(c => c.cardNo === selectedCardNo);
              if (!selected) return;

              const payload ={
                 cardNo: selected.cardNo,
                  mchtUniqueNo: String(mchtUniqueNo ?? ""),
                  cardTxntBalance: String(amount),
                  cvc:selected.cvc,
                  autoPay: "true",
                  cardNick: selected.cardNick,
              }
              router.push({
      pathname: "/payment/VerificationPage",
      params: {
        
        successRoute: "/payment/PayCompletePage",
        
        successPayload: encodeURIComponent(JSON.stringify(payload)),
      },
    });
  }}
            size="sm"
            className="flex-1 h-12 ml-2"
          >
            <Text className="body-md-bold text-white">Pay</Text>
          </Button>
        </View>
      </View>
    </SafeAreaView>
  )
}
