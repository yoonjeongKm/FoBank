import type { ImageSourcePropType } from 'react-native';

export interface Card {
  cardNo: string;
  accNo: string;
  wthdDate: string;
  cardNick: string;
  cvc: string;
  cardPrdImgUrl: ImageSourcePropType | null;
}
