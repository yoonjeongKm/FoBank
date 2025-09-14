import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from 'react-native';
import { FormProvider } from 'react-hook-form';
import SearchInput from '@/features/notice/components/ui/SearchInput';
import { useNoticeForm } from '@/features/notice/hooks/useNoticeForm';
import { useNoticeFocus } from '@/features/notice/hooks/useNoticeFocus';
import { useState } from 'react';
import { mockNotices } from '@/features/notice/api/notice.mock';
import NoticeCard from '@/features/notice/components/ui/NoticeCard';

export default function NoticeMainPage() {
  const methods = useNoticeForm();
  const { inputRef } = useNoticeFocus({ methods });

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
        <Text className="px-4 title-xl-bold">Notice</Text>
        <View className="mt-4 px-4">
          <SearchInput ref={inputRef} onSubmitEditing={handleSearch} />
        </View>
        <ScrollView className="mt-4">
          {mockupData.map((notice) => (
            <NoticeCard key={notice.id} {...notice} />
          ))}
        </ScrollView>
      </SafeAreaView>
    </FormProvider>
  );
}
