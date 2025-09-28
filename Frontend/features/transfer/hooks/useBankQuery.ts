import { useQuery } from '@tanstack/react-query';

import { getBankList } from '../api/bank.api';
import type { BankListResponse } from '../types/banklist.response';

export const bankQueryKeys = {
  BANK: 'bank',
  LIST: 'list',
} as const;

export function useBankList() {
  return useQuery<BankListResponse['data']>({
    queryKey: [bankQueryKeys.BANK, bankQueryKeys.LIST],
    queryFn: getBankList,
    staleTime: 5 * 60 * 1000,
  });
}
