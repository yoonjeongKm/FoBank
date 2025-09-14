import { ImageSourcePropType } from 'react-native';

export interface AcctProduct {
  acctPrdId: number; // id, UniqueNo 어떤게 맞는지
  acctPrdNm: string;
  basisInterRate: string;
  maxInterRate: string | null;
  bank: Bank;
}

export interface Bank {
  bankCode: string;
  bankNm: string;
  bankNmEn: string;
  bankLogoUrl: ImageSourcePropType | null; // 추후에 수정
}
