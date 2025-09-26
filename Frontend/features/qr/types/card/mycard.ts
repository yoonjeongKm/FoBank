import { ImageSourcePropType } from "react-native";

export interface CardInfo {
  cardId: number;
  cardNo: string;
  acctNo: string;          // <- accNo 오타 주의
  wthdDate: string;        // "YYYY-MM-DD"
  cardNick: string;
  cvc: string;          
  cardPrdImgUrl?: string; //string으로 바꿀것
}
