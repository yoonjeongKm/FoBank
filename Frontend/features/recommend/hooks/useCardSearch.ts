import { useState } from 'react';

import type { GetCardPrdListRequest } from '@/features/recommend/types/card/cardPrd.request.dto';

export function useCardSearch() {
  // 요청 파라미터
  const [params, setParams] = useState<GetCardPrdListRequest>({
    ctg: null,
    baselinePerformance: null,
    dscntRate: null,
    cardIssuer: null,
    page: 0,
    size: 10,
  });

  // 카테고리 선택
  const handleCategorySelect = (engName: string | undefined) => {
    setParams((prev) => ({
      ...prev,
      ctg: engName ?? null, // string 그대로 유지
      page: 0,
    }));
  };

  // 발급사 선택
  const handleIssuerSelect = (engName: string | undefined) => {
    setParams((prev) => ({
      ...prev,
      cardIssuer: engName ? engName : null,
      page: 0,
    }));
  };

  // 성능 기준 선택
  const handleBaselineSelect = (baseline: string | null) => {
    setParams((prev) => ({
      ...prev,
      baselinePerformance: baseline,
      page: 0,
    }));
  };

  // 할인율 선택
  const handleDscntRateSelect = (rate: string | null) => {
    setParams((prev) => ({
      ...prev,
      dscntRate: rate,
      page: 0,
    }));
  };

  return {
    params,
    handleCategorySelect,
    handleIssuerSelect,
    handleBaselineSelect,
    handleDscntRateSelect,
    setParams,
  };
}
