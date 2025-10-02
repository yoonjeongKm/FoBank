import type { CardProduct } from '@/features/recommend/types/card/cardPrd.model';
import type { GetCardPrdDetailResponse } from '@/features/recommend/types/card/cardPrd.response.dto';

export type CardPrdItemProps = CardProduct & {
  className?: string;
};

export type CardPrdItemDetailProps = GetCardPrdDetailResponse['data'] & {
  className?: string;
};
