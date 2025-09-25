export interface BankInfo{
    bankNmEn:string;
    bankCode:string;
    bankLogoUrl:string;
}
export interface Accounts {
  acctId:number;
  acctNo: string;
  acctNick: string | null;
  acctPrdNmEn: string;
  acctBalance: string;
  isPrimary: boolean;
  bank: BankInfo;
}
export interface MyAccountListResponse{
    status:number;
    message:string;
    data:{
        totalBalance: string;
        accounts:Accounts[];
    }
}