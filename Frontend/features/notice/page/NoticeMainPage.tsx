import clsx from 'clsx';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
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

  // 🔽 필터 섹션 열고 닫기 상태
  const [showFilters, setShowFilters] = useState(false);

  return (
    <FormProvider {...methods}>
      <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
        {/* 헤더 */}
        <MainHeader
          mainTitle={<Text className="text-gray-900 title-xl-bold">Notice</Text>}
          onPress={() => router.push('/test/TestPage')}
        />

        <ScrollView
          className="flex-1 p-4"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 검색창 */}
          <View
            className="mb-4 rounded-3xl bg-white p-4 shadow-sm"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
              elevation: 1,
            }}
          >
            <SearchInput
              ref={inputRef}
              onSubmitEditing={handleSearch}
              onClear={handleClearSearch}
            />
          </View>
          <View className={'mb-2 mr-2 flex items-end justify-center'}>
            <Pressable onPress={() => setShowFilters((prev) => !prev)}>
              <Ionicons
                name={showFilters ? 'close-outline' : 'options-outline'}
                size={24}
                color="#007AFF"
              />
            </Pressable>
          </View>
          {/* 카테고리 필터 (토글로 열림/닫힘) */}
          {showFilters && (
            <View
              className="mb-4 rounded-3xl bg-white p-4 shadow-sm"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
                elevation: 1,
              }}
            >
              <Text className="title-md-bold mb-3 text-gray-900">Categories</Text>
              <View className="flex-row flex-wrap gap-2">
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
                        'body-sm-medium',
                        selectedCategory === c.ctgId ? 'text-white' : 'text-gray-600',
                      )}
                    >
                      {c.ctgNm}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* 공지 리스트 */}
          {isLoading ? (
            <View className="flex-1 items-center justify-center py-12">
              <ActivityIndicator size="large" color="#007AFF" />
              <Text className="mt-3 text-customGray1">Loading notices...</Text>
            </View>
          ) : data?.items.length === 0 ? (
            <View className="flex-1 items-center justify-center py-12">
              <Image
                source={FoFoImage}
                style={{ width: 150, height: 150, resizeMode: 'contain' }}
              />
              <Text className="title-md-medium mt-4 text-customGray1">No search results found</Text>
            </View>
          ) : (
            <View className="gap-3">
              {data?.items.map((notice) => (
                <NoticeItem key={notice.noticeId} {...notice} />
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </FormProvider>
  );
}
