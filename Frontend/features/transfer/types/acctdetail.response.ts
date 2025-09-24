export interface BankInfo{
    bankNmEn:string;
    bankCode:string;
    bankLogoUrl:string;
}

export interface MyAccountDetailResponse {
  status: number;
  message: string;
  data: {
    acctNo: string;
    acctNick: string | null;
    acctPrdNmEn: string;
    acctBalance: string;
    appliedInterRate: string;
    createdAt: string;
    bank: BankInfo;
  };
}