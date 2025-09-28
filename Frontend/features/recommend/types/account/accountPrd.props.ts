import type { AcctProduct } from '@/features/recommend/types/account/accountPrd.model';

export type AccountPrdItemProps = AcctProduct & {
  className?: string;
};

export type AccountPrdItemDetailProps = {
  acctPrdId: number;
};
