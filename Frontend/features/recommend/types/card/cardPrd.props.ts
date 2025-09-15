import { CardProduct } from '@/features/recommend/types/card/cardPrd.model';
import { GetCardPrdDetailResponse } from '@/features/recommend/types/card/cardPrd.response.dto';

export type CardPrdItemProps = CardProduct & {
  className?: string;
};

export type CardPrdItemDetailProps = GetCardPrdDetailResponse['data'] & {
  className?: string;
};
