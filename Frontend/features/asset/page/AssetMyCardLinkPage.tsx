import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BankLogo from '@/features/asset/components/ui/BankLogo';
import { useAvailableLinkCardList, useLinkingCard } from '@/features/asset/hooks/useCardQuery';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';

export default function AssetMyCardLinkPage() {
  const { data, isLoading, isError } = useAvailableLinkCardList();
  const [showAll, setShowAll] = useState(false);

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
  const linkingCardMutation = useLinkingCard();

  // 연동 성공/실패 처리
  React.useEffect(() => {
    if (linkingCardMutation.isSuccess) {
      setAlertModal({
        isVisible: true,
        title: 'Link Complete',
        message: 'Cards have been successfully linked.',
        variant: 'single-confirm-btn',
        onConfirm: () => {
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

  // 카드 연동 함수
  const handleLinkCards = () => {
    setAlertModal({
      isVisible: true,
      title: 'Link Cards',
      message: 'Do you want to link your cards?',
      variant: 'double-confirm-btn',
      onConfirm: () => {
        setAlertModal((prev) => ({ ...prev, isVisible: false }));
        linkingCardMutation.mutate();
      },
      confirmText: 'Link',
      cancelText: 'Cancel',
    });
  };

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
            </View>

            <View className="flex gap-3">
              {/* 로딩 */}
              {isLoading && <IsLoading />}

              {/* 에러 */}
              {!isLoading && isError && (
                <IsError content="Failed to load available cards. Please try again." />
              )}

              {/* 데이터 없음 */}
              {!isLoading && !isError && (availableCardList?.length ?? 0) === 0 && (
                <IsError content="No linkable cards available." />
              )}

              {/* 정상 */}
              {!isLoading && !isError && (availableCardList?.length ?? 0) > 0 && (
                <>
                  {displayedCards?.map((card) => (
                    <View
                      key={card.cardNo}
                      className="flex-row items-center rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
                    >
                      <BankLogo url={card.cardPrdImgUrl} size={50} />
                      <View className="ml-5 flex-1">
                        <Text className="text-base text-black">{card.cardName}</Text>
                        <Text className="text-sm text-customGray1">{card.cardNo}</Text>
                      </View>
                    </View>
                  ))}

                  {/* 더보기 버튼 */}
                  {availableCardList!.length > 5 && (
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
                </>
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
