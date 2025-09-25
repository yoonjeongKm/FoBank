import { useMutation, UseMutationOptions, useQueryClient } from "@tanstack/react-query";
import { TransferResponse } from "../types/transfer.response";
import { TransferRequest } from "../types/transfer.request";
import { requestTransfer } from "../api/transfer.api";
import { accountQueryKeys } from "./useMyAccountQuery";

export function useTransfer(
  options?: UseMutationOptions<
    TransferResponse["data"],
    unknown,
    TransferRequest,
    unknown
  >
) {
  const qc = useQueryClient();

  return useMutation<
    TransferResponse["data"],
    unknown,
    TransferRequest,
    unknown
  >({
    mutationFn: requestTransfer,
    // 먼저 전달받은 옵션을 펼치고
    ...options,
    // 마지막에 onSuccess 재정의(우리 로직 + 사용자 콜백)
    onSuccess: (data, vars, ctx, mutation) => {
      // ✅ 송금 성공 시 캐시 무효화
      if (vars?.fromAcctNo) {
        qc.invalidateQueries({
          queryKey: [accountQueryKeys.ACCOUNT, accountQueryKeys.DETAIL, vars.fromAcctNo],
        });
      }
      qc.invalidateQueries({
        queryKey: [accountQueryKeys.ACCOUNT, accountQueryKeys.LIST],
      });

      // ✅ 사용자가 넘긴 onSuccess도 v5 시그니처(4개 인자)로 호출
      options?.onSuccess?.(data, vars, ctx, mutation);
    },
  });
}