import { useQuery } from "@tanstack/react-query";
import type { MyAccountDetailResponse } from "../types/acctdetail.response";
import { getMyAccountDetail } from "../api/myacctdetail.api"
import { MyAccountListResponse } from "../types/myacctlist.response";
import { getMyAccountList, MyList } from "../api/myacctlist.api";

export const accountQueryKeys = {
  ACCOUNT: "account",
  DETAIL: "detail",
  LIST: "list",
} as const;

/** 계좌 상세 조회 훅 */
export function useMyAccountDetail(acctNo: string) {
  return useQuery<MyAccountDetailResponse["data"]>({
    queryKey: [accountQueryKeys.ACCOUNT, accountQueryKeys.DETAIL, acctNo],
    queryFn: () => getMyAccountDetail(acctNo),
    enabled: !!acctNo,          
    staleTime: 60 * 1000,       
  });
}

export function useMyAccountList(params:MyList){
  return useQuery<MyAccountListResponse['data']>({
    queryKey: [accountQueryKeys.ACCOUNT, accountQueryKeys.LIST,params.excludeAcctNo],
    queryFn: ()=>getMyAccountList(params),
    staleTime: 60 * 1000, 

  });
}