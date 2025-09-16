import { Accounts } from '@/features/asset/types/account/myAcct.model';

export interface GetMyAccountListResponse {
  status: number;
  message: string;
  data: {
    totalBalance: number;
    accounts: Accounts[];
  };
}
