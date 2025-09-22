import clsx from 'clsx';
import { router } from 'expo-router';
import React from 'react';
import { FormProvider } from 'react-hook-form';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FoFoImage from '@/assets/png/FoFoQue.png';
import NoticeItem from '@/features/notice/components/ui/NoticeItem';
import SearchInput from '@/features/notice/components/ui/SearchInput';
import { categories } from '@/features/notice/constants/categories';
import { useNoticeForm } from '@/features/notice/hooks/useNoticeForm';
import { useNoticeInputFocus } from '@/features/notice/hooks/useNoticeInputFocus';
import { useGetNoticeList } from '@/features/notice/hooks/useNoticeQuery';
import { useNoticeSearch } from '@/features/notice/hooks/useNoticeSearch';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';

export default function NoticeMainPage() {
  const methods = useNoticeForm();
  const { inputRef } = useNoticeInputFocus({ methods });

  const { params, selectedCategory, handleSearch, handleClearSearch, handleCategorySelect } =
    useNoticeSearch(methods);

  const { data, isLoading } = useGetNoticeList(params);

  return (
    <FormProvider {...methods}>
      <SafeAreaView className="flex-1 bg-backGroundColor1" edges={['top']}>
        {/* 헤더 */}
        <MainHeader
          mainTitle={<Text className="title-xl-bold">Notice</Text>}
          onPress={() => router.push('/test/TestPage')}
        />

        {/* 검색창 */}
        <View className="mt-2 px-4">
          <SearchInput ref={inputRef} onSubmitEditing={handleSearch} onClear={handleClearSearch} />
        </View>

        {/* 카테고리 선택 */}
        <View className="mt-4 flex-row flex-wrap gap-2 px-4">
          {categories.map((c, index) => (
            <Pressable
              key={c.ctgId ?? `category-${index}`}
              onPress={() => handleCategorySelect(c.ctgId)}
              className={clsx(
                'rounded-full border px-4 py-2',
                selectedCategory === c.ctgId
                  ? `${c.borderColor} ${c.tagColor}`
                  : 'border-gray-300 bg-white',
              )}
            >
              <Text
                className={clsx(
                  'title-md-medium',
                  selectedCategory === c.ctgId ? 'text-white' : 'text-gray-600',
                )}
              >
                {c.ctgNm}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* 로딩 / 결과 없음 / 공지 리스트 */}
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#007AFF" />
            <Text className="mt-3 text-customGray1">Loading notices...</Text>
          </View>
        ) : data?.items.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
            <Text className="title-md-medium mt-4 text-customGray1">No search results found</Text>
          </View>
        ) : (
          <View className="mt-4 flex-1">
            <ScrollView
              className="flex-1 bg-customGray3 px-2"
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}
            >
              {data?.items.map((notice) => (
                <NoticeItem key={notice.noticeId} {...notice} />
              ))}
            </ScrollView>
          </View>
        )}
      </SafeAreaView>
    </FormProvider>
  );
}
