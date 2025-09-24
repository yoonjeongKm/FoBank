import { useQuery } from "@tanstack/react-query";
import type { AcctHolderRequest } from "../types/acctholder.request";
import type { AcctHolderResponse } from "../types/acctholder.response";
import { checkAcctHolder } from "../api/acctholdercheck.api";

export function useCheckAccountHolder(params?: AcctHolderRequest) {
  const enabled = !!params?.bankCode && !!params?.acctNo;

  return useQuery<AcctHolderResponse["data"]>({
    queryKey: ["acct-holder", params?.bankCode, params?.acctNo],
    queryFn: () => checkAcctHolder(params as AcctHolderRequest),
    enabled,                // 둘 다 있어야 호출
    staleTime: 0,           // 항상 최신
  });
}