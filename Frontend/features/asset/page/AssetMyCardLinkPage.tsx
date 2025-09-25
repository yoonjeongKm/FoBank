import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import { useAvailableLinkCardList, useLinkingCard } from '@/features/asset/hooks/useCardQuery';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import IsError from '@/features/shared/components/ui/IsError';
import BankLogo from '@/features/asset/components/ui/BankLogo';

export default function AssetMyCardLinkPage() {
  const { data, isLoading, isError } = useAvailableLinkCardList();
  const [showAll, setShowAll] = useState(false);
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());

  // AlertModal 상태 관리
  const [alertModal, setAlertModal] = useState<{
    isVisible: boolean;
    title: string;
    message: string;
    variant: 'single-confirm-btn' | 'double-confirm-btn';
    onConfirm: () => void;
    confirmText: string;
    cancelText: string;
  }>({
    isVisible: false,
    title: '',
    message: '',
    variant: 'single-confirm-btn',
    onConfirm: () => {},
    confirmText: 'OK',
    cancelText: 'Cancel',
  });

  const availableCardList = data;
  const displayedCards = showAll ? availableCardList : availableCardList?.slice(0, 5);

  // 카드 연동 뮤테이션
  const linkingCardMutation = useLinkingCard({
    cardList: Array.from(selectedCards).map((cardNo) => {
      const card = availableCardList?.find((c) => c.cardNo === cardNo);
      return {
        cardNo,
        cardNick: card?.cardName || 'Unknown Card',
      };
    }),
  });

  // 연동 성공/실패 처리
  React.useEffect(() => {
    if (linkingCardMutation.isSuccess) {
      setAlertModal({
        isVisible: true,
        title: 'Link Complete',
        message: 'Cards have been successfully linked.',
        variant: 'single-confirm-btn',
        onConfirm: () => {
          setSelectedCards(new Set());
          setAlertModal((prev) => ({ ...prev, isVisible: false }));
          router.back();
        },
        confirmText: 'OK',
        cancelText: 'Cancel',
      });
    }
  }, [linkingCardMutation.isSuccess]);

  React.useEffect(() => {
    if (linkingCardMutation.isError) {
      setAlertModal({
        isVisible: true,
        title: 'Link Failed',
        message: 'An error occurred while linking cards. Please try again.',
        variant: 'single-confirm-btn',
        onConfirm: () => {
          setAlertModal((prev) => ({ ...prev, isVisible: false }));
        },
        confirmText: 'OK',
        cancelText: 'Cancel',
      });
    }
  }, [linkingCardMutation.isError]);

  // 카드 선택/해제 함수
  const toggleCardSelection = (cardNo: string) => {
    setSelectedCards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(cardNo)) {
        newSet.delete(cardNo);
      } else {
        newSet.add(cardNo);
      }
      return newSet;
    });
  };

  // 카드 연동 함수
  const handleLinkCards = () => {
    if (selectedCards.size === 0) {
      setAlertModal({
        isVisible: true,
        title: 'Notice',
        message: 'Please select cards to link.',
        variant: 'single-confirm-btn',
        onConfirm: () => {
          setAlertModal((prev) => ({ ...prev, isVisible: false }));
        },
        confirmText: 'OK',
        cancelText: 'Cancel',
      });
      return;
    }

    setAlertModal({
      isVisible: true,
      title: 'Link Cards',
      message: `Do you want to link ${selectedCards.size} selected card(s)?`,
      variant: 'double-confirm-btn',
      onConfirm: () => {
        setAlertModal((prev) => ({ ...prev, isVisible: false }));
        linkingCardMutation.mutate();
      },
      confirmText: 'Link',
      cancelText: 'Cancel',
    });
  };

  // 버튼 텍스트 & 액션 분기
  const isEmptyOrError = isError || (availableCardList?.length ?? 0) === 0;
  const isLinking = linkingCardMutation.isPending;
  const buttonText = isEmptyOrError ? 'Go Back' : isLinking ? 'Linking...' : 'Link Card';
  const buttonAction = isEmptyOrError ? () => router.back() : handleLinkCards;

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-gray-50">
      <DetailLayout buttonText={buttonText} onPress={buttonAction}>
        <ScrollView className="flex gap-6 p-4">
          {/* Card List Section */}
          <View
            className="flex-1 rounded-3xl bg-white p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 6,
              elevation: 2,
            }}
          >
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-gray-900 title-lg-bold">Available Cards</Text>
              {selectedCards.size > 0 && (
                <Text className="text-primaryBlue1 body-sm-medium">
                  {selectedCards.size} selected
                </Text>
              )}
            </View>

            <View className="flex gap-3">
              {isLoading ? (
                <IsLoading />
              ) : isError ? (
                <IsError />
              ) : (availableCardList?.length ?? 0) === 0 ? (
                <IsError content="No available cards." />
              ) : (
                displayedCards?.map((card) => {
                  const isSelected = selectedCards.has(card.cardNo);
                  return (
                    <Pressable key={card.cardNo} onPress={() => toggleCardSelection(card.cardNo)}>
                      <View
                        className={`flex-row items-center rounded-xl border px-4 py-3 ${
                          isSelected
                            ? 'border-primaryBlue1 bg-blue-50'
                            : 'border-gray-100 bg-gray-50'
                        }`}
                      >
                        <BankLogo url={card.cardPrdImgUrl} size={50} />
                        <View className={'ml-5 flex-1'}>
                          <Text className="text-base text-black">{card.cardName}</Text>
                          <Text className="text-sm text-customGray1">{card.cardNo}</Text>
                        </View>
                        {/* 선택 상태 표시 */}
                        <View
                          className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
                            isSelected ? 'border-primaryBlue1 bg-primaryBlue1' : 'border-gray-300'
                          }`}
                        >
                          {isSelected && <Text className="text-xs text-white">✓</Text>}
                        </View>
                      </View>
                    </Pressable>
                  );
                })
              )}
            </View>

            {/* Show More Button */}
            {Array.isArray(availableCardList) && availableCardList.length > 5 && (
              <View className="mt-4 items-center">
                <Pressable
                  onPress={() => setShowAll((prev) => !prev)}
                  className="flex w-1/2 items-center justify-center rounded-full border border-primaryBlue1 px-4 py-2"
                >
                  <Text className="body-xss-medium text-primaryBlue1">
                    {showAll ? 'Show Less ▲' : 'Show More ▼'}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* Card Linking Info Section */}
          <View
            className="mt-6 flex-1 rounded-3xl bg-white p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 6,
              elevation: 2,
            }}
          >
            <Text className="mb-3 text-gray-900 title-lg-bold">Link Your Card</Text>
            <Text className="mb-6 text-customGray1 body-sm-regular">
              Import your own cards to check usage history and benefits.
            </Text>

            <View className="mb-6 rounded-xl bg-customGray3 px-5 py-6">
              <Text className="mb-3 text-black body-sm-bold">What you can do after linking</Text>
              <Text className="leading-6 text-customGray1 body-xs-regular">
                • View card transactions and balances{'\n'}• Manage bills and receive payment alerts
                {'\n'}• Track benefits and rewards in one place
              </Text>
            </View>

            <Text className="leading-6 text-customGray1 body-xs-regular">
              All card information is securely encrypted.{'\n'}
              No data will be shared without your consent.
            </Text>
          </View>
        </ScrollView>
      </DetailLayout>

      {/* AlertModal */}
      <AlertModal
        isVisible={alertModal.isVisible}
        onClose={() => setAlertModal((prev) => ({ ...prev, isVisible: false }))}
        title={alertModal.title}
        variant={alertModal.variant}
        onConfirm={alertModal.onConfirm}
        confirmText={alertModal.confirmText}
        cancelText={alertModal.cancelText}
      >
        <Text className="text-gray-700">{alertModal.message}</Text>
      </AlertModal>
    </SafeAreaView>
  );
}
