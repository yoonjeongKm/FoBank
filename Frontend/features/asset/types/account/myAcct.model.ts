export interface Bank {
  bankNm: string;
  bankNmEn: string;
  bankLogoUrl: string;
}

export interface Accounts {
  acctNo: string;
  acctNick: string;
  acctPrdNm: string;
  acctBalance: string;
  bank: Bank[];
}
