import { useEffect, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { categories } from '@/features/notice/constants/categories';
import type { NoticeListRequest } from '@/features/notice/types/notice.request.dto';

export function useNoticeSearch(methods: UseFormReturn<NoticeListRequest>) {
  const initialCtgId = categories[0]?.ctgId; // number | undefined

  const [params, setParams] = useState<{ keyword?: string; ctgId?: number | undefined }>({
    ctgId: initialCtgId,
  });

  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(initialCtgId);

  // 폼 값에도 반영 (한 번만 실행)
  useEffect(() => {
    methods.setValue('ctgId', initialCtgId);
  }, [initialCtgId, methods]);

  // 검색 실행
  const handleSearch = () => {
    const keyword = methods.getValues('keyword');
    setParams((prev) => ({
      ...prev,
      keyword: keyword ?? '',
    }));
  };

  // 검색어 초기화
  const handleClearSearch = () => {
    methods.setValue('keyword', '');
    setParams((prev) => ({
      ...prev,
      keyword: '',
    }));
  };

  // 카테고리 선택/해제
  const handleCategorySelect = (ctgId: number | undefined) => {
    if (selectedCategory === ctgId) {
      // 다시 누르면 해제 → 전체 검색 (undefined)
      setSelectedCategory(undefined);
      methods.setValue('ctgId', undefined);
      setParams((prev) => ({
        ...prev,
        ctgId: undefined,
      }));
    } else {
      // 새 카테고리 선택
      setSelectedCategory(ctgId);
      methods.setValue('ctgId', ctgId);
      setParams((prev) => ({
        ...prev,
        ctgId,
      }));
    }
  };

  return {
    params,
    selectedCategory,
    handleSearch,
    handleClearSearch,
    handleCategorySelect,
  };
}
