import type { UseMutationOptions } from '@tanstack/react-query';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { requestTransfer } from '../api/transfer.api';
import type { TransferRequest } from '../types/transfer.request';
import type { TransferResponse } from '../types/transfer.response';
import { invalidateAccountQueries } from './invalidateAccountQueries';
import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';
import queryClient from '@/features/shared/providers/QueryProvider';

export function useTransfer(
  options?: UseMutationOptions<TransferResponse['data'], unknown, TransferRequest>,
) {
  const qc = useQueryClient();

  return useMutation<TransferResponse['data'], unknown, TransferRequest, unknown>({
    mutationFn: requestTransfer,
    ...options,
    onSuccess: (data, vars, ctx, mutation) => {
      // ✅ 송금 성공 시 관련 캐시 전부 무효화
      invalidateAccountQueries(qc, { fromAcctNo: vars?.fromAcctNo });

      // 사용자 onSuccess도 그대로 호출
      options?.onSuccess?.(data, vars, ctx, mutation);
    },
  });
}
