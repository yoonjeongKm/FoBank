import CardImage from '@/assets/png/mockCardImage.png';
import type { GetMyCardDetailResponse } from '@/features/asset/types/card/myCard.response.dto';

export const mockCardDetail: GetMyCardDetailResponse = {
  status: 200,
  message: '카드 상세 조회 성공',
  data: {
    cardNo: '1234-5678-9012-3456',
    accNo: '110-123-456789',
    wthdDate: '2025-12-31',
    cardNick: '주거래 신용카드',
    cvc: '123',
    cardPrdImgUrl: CardImage,
    benefit: [
      {
        benefitCtgId: 'B001',
        benefitCtgNm: '주유',
        benefitDscrpt: '주유소 결제 시 5% 할인',
        dscntRate: '5%',
      },
      {
        benefitCtgId: 'B002',
        benefitCtgNm: '영화',
        benefitDscrpt: '영화 티켓 3,000원 할인',
        dscntRate: '3,000원',
      },
      {
        benefitCtgId: 'B003',
        benefitCtgNm: '쇼핑',
        benefitDscrpt: '온라인 쇼핑 결제 시 10% 적립',
        dscntRate: '10%',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNmEn: 'KB Card',
        cardIssuerLogoUrl: CardImage,
      },
      {
        cardIssuerNmEn: 'Visa',
        cardIssuerLogoUrl: CardImage,
      },
    ],
  },
};
