import { AcctProduct, Bank } from '@/features/recommend/types/account/accountPrd.model';
import { GetAccountPrdDetailResponse } from '@/features/recommend/types/account/accountPrd.response.dto';

export type AccountPrdItemProps = AcctProduct & {
  className?: string;
};

export type AccountPrdItemDetailProps = GetAccountPrdDetailResponse['data'] & {
  bank: Bank;
  acctNm: string;
  basisInterRate: string;
  maxInterRate?: string;
  acctPrdInterRateDscprt: string;
  eligibilityCriteria?: string;
  acctCreateUrl?: string;
  className?: string;
};
