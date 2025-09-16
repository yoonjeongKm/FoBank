import { Accounts } from '@/features/asset/types/account/myAcct.model';

export interface GetAccountListResponse {
  status: number;
  message: string;
  data: {
    totalBalance: number;
    accounts: Accounts[];
  };
}
