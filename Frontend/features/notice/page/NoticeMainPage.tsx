import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from 'react-native';
import { FormProvider } from 'react-hook-form';
import SearchInput from '@/features/notice/components/ui/SearchInput';
import { useNoticeForm } from '@/features/notice/hooks/useNoticeForm';
import { useNoticeFocus } from '@/features/notice/hooks/useNoticeFocus';
import useGetSearch from '@/features/notice/hooks/useSearchNotice';
import { useState } from 'react';

export default function NoticeMainPage() {
  const methods = useNoticeForm();
  const { inputRef } = useNoticeFocus({ methods });

  const [searchKeyword, setSearchKeyword] = useState('');

  const handleSearch = () => {
    const keyword = methods.getValues('keyword');
    console.log('검색값:', keyword);
    setSearchKeyword(keyword);
  };

  // 이건 추후에 api 연결되면 사용할거임
  // const { data, isLoading } = useGetSearch({ keyword: searchKeyword });

  return (
    <FormProvider {...methods}>
      <SafeAreaView className="flex-1 bg-white px-4">
        <Text className="title-xl-bold">Notice</Text>
        <SearchInput ref={inputRef} onSubmitEditing={handleSearch} />
      </SafeAreaView>
    </FormProvider>
  );
}
