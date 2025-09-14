import { AcctPrdList, Bank } from '@/features/recommend/types/account/accountPrd.model';

export interface GetAccountPrdListResponse {
  status: number;
  message: string;
  data: {
    page: number;
    size: number;
    total: number;
    acctPrdList: AcctPrdList[];
  };
}

export interface GetAccountPrdDetailResponse {
  status: number;
  message: string;
  data: {
    acctPrdId: number;
    bank: Bank;
    acctNm: string;
    basisInterRate: string;
    maxInterRate: string | null;
    acctPrdInterRateDscprt: string;
    eligibilityCriteria: string | null;
    acctCreateUrl: string | null;
  };
}
