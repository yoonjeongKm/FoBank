import type { ImageSourcePropType } from 'react-native';

export interface Bank {
  bankNm: string;
  bankNmEn: string;
  bankLogoUrl: ImageSourcePropType | null;
}

export interface Accounts {
  acctNo: string;
  acctNick: string;
  acctPrdNm: string;
  acctBalance: string;
  bank: Bank[];
}
