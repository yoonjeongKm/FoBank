import { useMutation } from "@tanstack/react-query";
import { requestPay } from "../api/pay.api";
import type { PayRequest } from "../types/pay/pay.request";
import type { PayResponse } from "../types/pay/pay.response";

export function usePay() {
  return useMutation<PayResponse["data"], unknown, PayRequest>({
    mutationKey: ["payment", "pay"],
    mutationFn: requestPay,
    retry: 0, // 결제는 자동 재시도 비권장
  });
}
