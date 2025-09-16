import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from 'react-native';
import { FormProvider } from 'react-hook-form';
import SearchInput from '@/features/notice/components/ui/SearchInput';
import { useNoticeForm } from '@/features/notice/hooks/useNoticeForm';
import { useNoticeInputFocus } from '@/features/notice/hooks/useNoticeInputFocus';
import React, { useState } from 'react';
import { mockNotices } from '@/features/notice/api/notice.mock';
import NoticeItem from '@/features/notice/components/ui/NoticeItem';
import { router } from 'expo-router';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';

// 검색 로직 어떻게 할지 고민
/*
  1. 초반 공지글 목록 조회 api 를 이용해 결과값을 다 가져온뒤 캐싱한다음
  그값을 이용해서 검색 조회 결과 반환 (서버에서 한번에 모든 목록 값을 넘겨줘야한다)
  이미 무한스크롤로 진행하기로 해서 힘들수도 있음.

  2. 매 키패드에 입력될때마다 요청

  3. 키패드에 입력후 확인 버튼 터치시 요청
*/
export default function NoticeMainPage() {
  const methods = useNoticeForm();
  const { inputRef } = useNoticeInputFocus({ methods });

  const [searchKeyword, setSearchKeyword] = useState('');
  const mockupData = mockNotices;

  const handleSearch = () => {
    const keyword = methods.getValues('keyword');
    console.log('검색값:', keyword);
    setSearchKeyword(keyword);
  };

  // 이건 추후에 api 연결되면 사용할거임
  // const { data, isLoading } = useGetSearch({ keyword: searchKeyword });

  return (
    <FormProvider {...methods}>
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <MainHeader
          mainTitle={<Text className={'title-xl-bold'}>Notice</Text>}
          onPress={() => router.push('../../test/TestPage')}
        />
        <View className="mt-2 px-4">
          <SearchInput ref={inputRef} onSubmitEditing={handleSearch} />
        </View>
        <ScrollView className="mt-4">
          {mockupData.map((notice) => (
            <NoticeItem key={notice.id} {...notice} />
          ))}
        </ScrollView>
      </SafeAreaView>
    </FormProvider>
  );
}
