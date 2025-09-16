import type { Card } from '@/features/asset/types/card/myCard.model';

export interface GetMyCardListResponse {
  status: number;
  message: string;
  data: {
    page: number | null;
    size: number | null;
    total: number | null;
    cardList: Card[];
  };
}
