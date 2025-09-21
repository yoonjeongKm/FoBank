import type { GetMyAccountDetailResponse } from '@/features/asset/types/account/myAcct.response.dto';

export const mockAccountDetail: GetMyAccountDetailResponse = {
  status: 200,
  message: 'success',
  data: {
    acctNo: '123-456-789012',
    bankNmEn: 'KB Bank',
    acctNick: '직장인우대통장',
    acctPrdNm: '저축예금',
    acctBalance: '3668126',
    appliedInterRate: '0.1',
    createdAt: '2023-06-15',
  },
};
