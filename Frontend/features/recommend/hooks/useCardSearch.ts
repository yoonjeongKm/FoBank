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
    size: 100,
  });

  // 카테고리 선택
  const handleCategorySelect = (engName: string | undefined) => {
    setParams((prev) => ({
      ...prev,
      ctg: engName ?? null,
    }));
  };

  // 발급사 선택
  const handleIssuerSelect = (engName: string | undefined) => {
    setParams((prev) => ({
      ...prev,
      cardIssuer: engName ? engName : null,
    }));
  };

  // 성능 기준 선택
  const handleBaselineSelect = (baseline: string | null) => {
    setParams((prev) => ({
      ...prev,
      baselinePerformance: baseline,
    }));
  };

  // 할인율 선택
  const handleDscntRateSelect = (rate: string | null) => {
    setParams((prev) => ({
      ...prev,
      dscntRate: rate,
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
