// import { Button } from "@/features/shared/components/ui/button/Button";
// import { router } from "expo-router";
// import { Pressable, Text, View } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";


// export default function CardSelect(){
//      return (
//         <SafeAreaView  className="flex-1 bg-white">
          
    
//           <View className="flex-1 items-center justify-center">
//           <Text className="title-xl-bold">멀티캠퍼스 7000KRW </Text>
//           <Text className="title-xl-regular">Proceed with payment?</Text>
//           </View>
    
//           <View className="w-full flex-row items-center px-4 -translate-y-20">
//           <Button  onPress={() => router.push('/payment/VerificationPage')} size="sm" className="flex-1 h-12 mr-2">
//           <Text className="body-md-bold text-white">Pay</Text>
//           </Button>
//           <Button onPress={() => console.log("취소하기")} size="sm" variant="secondary" className="flex-1 h-12 ml-2">
//             <Text className="body-md-bold text-white">Cancel</Text>
//           </Button>
//         </View>
         
//         </SafeAreaView>
//       );
// }


// PayConfirmMockScreen.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Dimensions, FlatList, Image, NativeScrollEvent, NativeSyntheticEvent, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Button } from "@/features/shared/components/ui/button/Button";

// ---------- 타입 & 목업 데이터 ----------
export interface CardInfo {
  cardNo: string;
  acctNo: string;          // 출금계좌번호
  wthdDate: string;        // "YYYY-MM-DD"
  cardNick: string;
  cvc: string;
  cardPrdImgUrl?: string;
}

const MOCK_CARDS: CardInfo[] = [
  {
    cardNo: "4572123412340074",
    acctNo: "3521352595454",
    wthdDate: "2025-09-01",
    cardNick: "ShinhanCard",
    cvc: "252",
    cardPrdImgUrl: "https://picsum.photos/seed/shinhan/600/380",
  },
  {
    cardNo: "5530123412341234",
    acctNo: "11023456789012",
    wthdDate: "2025-08-15",
    cardNick: "생활비 카드",
    cvc: "412",
    cardPrdImgUrl: "https://picsum.photos/seed/samsung/600/380",
  },
  {
    cardNo: "4628123412341299",
    acctNo: "1002333444555",
    wthdDate: "2025-08-02",
    cardNick: "주말 장보기",
    cvc: "739",
    cardPrdImgUrl: "https://picsum.photos/seed/hyundai/600/380",
  },
  {
    cardNo: "4910123412341111",
    acctNo: "09012345678901",
    wthdDate: "2025-07-20",
    cardNick: "통신비 자동이체",
    cvc: "184",
    cardPrdImgUrl: "https://picsum.photos/seed/kb/600/380",
  },
];

export default function PayConfirmMockScreen() {
  const { width: SW } = Dimensions.get("window");
  const GAP = 12;
  const CARD_W = Math.round(SW * 0.78);
  const SIDE_PAD = Math.max(0, Math.round((SW - CARD_W) / 2));
  const ITEM_SIZE = CARD_W + GAP;                      // ✅ 아이템 폭 + 간격

  const listRef = useRef<FlatList<CardInfo>>(null);    // ✅ 리스트 ref
  const cards = MOCK_CARDS;
  const [selectedCardNo, setSelectedCardNo] = useState<string | null>(null);

  useEffect(() => {
    if (cards.length && !selectedCardNo) setSelectedCardNo(cards[0].cardNo);
  }, [cards, selectedCardNo]);

  const selected = useMemo(() => cards.find(c => c.cardNo === selectedCardNo) ?? null, [cards, selectedCardNo]);
  const maskCard = (no?: string) => (no ? `**** **** **** ${no.slice(-4)}` : "");

  // ✅ 아이템 레이아웃(스크롤 계산 정확도/성능)
  const getItemLayout = (_: any, index: number) => ({
    length: ITEM_SIZE,
    offset: ITEM_SIZE * index,
    index,
  });

  // ✅ 스크롤 종료 시, 중앙 카드로 선택 동기화
  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / ITEM_SIZE);
    const clamped = Math.max(0, Math.min(index, cards.length - 1));
    if (cards[clamped] && cards[clamped].cardNo !== selectedCardNo) {
      setSelectedCardNo(cards[clamped].cardNo);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">

      {/* 카드 캐러셀 */}
      <FlatList
        ref={listRef}                                      // ✅ ref 연결
        data={cards}
        horizontal
        keyExtractor={(item) => item.cardNo}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: SIDE_PAD }}
        ItemSeparatorComponent={() => <View style={{ width: GAP }} />}
        decelerationRate="fast"
        snapToAlignment="start"
        snapToInterval={ITEM_SIZE}
        getItemLayout={getItemLayout}                      // ✅ 성능/정확도
        onMomentumScrollEnd={onMomentumScrollEnd}          // ✅ 스냅 뒤 동기화
        renderItem={({ item, index }) => {
          const active = item.cardNo === selectedCardNo;
          return (
            <Pressable
              onPress={() => {
                // ✅ 눌렀을 때 해당 인덱스로 스크롤(중앙에 오게)
                listRef.current?.scrollToOffset({ offset: ITEM_SIZE * index, animated: true });
                setSelectedCardNo(item.cardNo);
              }}
              className={`rounded-2xl ${active ? "ring-2 ring-blue-500" : "ring-0"} bg-white`}
              style={{ width: CARD_W }}
            >
              <View className="rounded-2xl overflow-hidden bg-gray-100" style={{ height: Math.round(CARD_W * 0.6) }}>
                {item.cardPrdImgUrl ? (
                  <Image source={{ uri: item.cardPrdImgUrl }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                ) : (
                  <View className="flex-1 items-center justify-center">
                    <Text className="text-gray-500">이미지 없음</Text>
                  </View>
                )}
              </View>

              <View className="mt-3 px-2 pb-2 items-center">
                <Text className="body-md-bold" numberOfLines={1}>{item.cardNick || "내 카드"}</Text>
                <Text className="text-customGray1 ">{maskCard(item.cardNo)}</Text>
              </View>
            </Pressable>
          );
        }}
      />

      {/* 결제 문구 */}
      <View className="mt-6 -translate-y-80 items-center">
        <Text className="title-xl-bold">멀티캠퍼스  7000원</Text>
        <Text className="title-xl-regular mt-1">Proceed with payment?</Text>
      </View>

      {/* 하단 버튼 */}
      <View className="w-full flex-row items-center px-4 -translate-y-20">
        <Button
          onPress={() => {
            if (!selectedCardNo) return;
            router.replace({ pathname: "/payment/VerificationPage", params: { cardNo: selectedCardNo } });
          }}
          size="sm"
          className="flex-1 h-12 mr-2"
        >
          <Text className="body-md-bold text-white">Pay</Text>
        </Button>
        <Button onPress={() => router.back()} size="sm" variant="secondary" className="flex-1 h-12 ml-2">
          <Text className="body-md-bold text-white">Cancel</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}



