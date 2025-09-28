import { CardInfo } from "./mycard";

export interface MyCardListResponse{
  status: number;
  message: string;
  data: {
    page: number;
    size: number;
    total: number;
    cardList: CardInfo[];
  };  
}