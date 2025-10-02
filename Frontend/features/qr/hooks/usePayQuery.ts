import { useMutation, useQueryClient } from '@tanstack/react-query';
import { requestPay } from '../api/pay.api';
import { invalidateCardQueries } from './invalidateCardQueries';
import type { PayRequest } from '../types/pay/pay.request';
import type { PayResponse } from '../types/pay/pay.response';

export function usePay() {
  const queryClient = useQueryClient();

  return useMutation<PayResponse['data'], unknown, PayRequest>({
    mutationKey: ['payment', 'pay'],
    mutationFn: requestPay,
    retry: 0, // 결제는 자동 재시도 비권장
    onSuccess: (data, variables) => {
      // 결제 성공 시 관련 쿼리들 무효화
      invalidateCardQueries(queryClient, variables.cardNo);
    },
  });
}
