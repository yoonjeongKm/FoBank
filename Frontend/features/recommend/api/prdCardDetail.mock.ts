import CardImage from '@/assets/png/mockCardImage.png';
import { GetCardPrdDetailResponse } from '@/features/recommend/types/card/cardPrd.response.dto';
import BankLogoImage from '@/assets/png/mockAccountImage.png';

export const prdCardDetailMock: GetCardPrdDetailResponse['data'][] = [
  {
    cardUniqueNo: '1003112315236123',
    cardPrdNm: '삼성카드 택시&생활',
    cardPrdDscrpt: '생활 20% 할인, 교통 10% 할인',
    baselinePerformance: '700000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.samsungcard.com/product/1003-a123',
    maxBenefitLimit: '13000',
    benefit: [
      {
        benefitCtgId: 'CG-9ca85f66311a23d',
        benefitCtgNm: '교통',
        benefitDscrpt: '택시비 20% 할인',
        dscntRate: '20.0',
      },
      {
        benefitCtgId: 'CG-4fa85f66311a23d',
        benefitCtgNm: '생활',
        benefitDscrpt: '카페 10% 할인',
        dscntRate: '10.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: '삼성',
        cardIssuerLogoUrl: BankLogoImage,
      },
    ],
  },
  {
    cardUniqueNo: '1003112315236124',
    cardPrdNm: '롯데카드 쇼핑',
    cardPrdDscrpt: '온라인 쇼핑 15% 적립',
    baselinePerformance: '500000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.lottecard.co.kr/product/2001-b234',
    maxBenefitLimit: '20000',
    benefit: [
      {
        benefitCtgId: 'CG-1aa85f66311a23d',
        benefitCtgNm: '쇼핑',
        benefitDscrpt: '온라인몰 15% 적립',
        dscntRate: '15.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: '롯데',
        cardIssuerLogoUrl: 'https://www.example.com/logo/lotte.png',
      },
    ],
  },
  {
    cardUniqueNo: '1003112315236125',
    cardPrdNm: 'KB국민카드 여행',
    cardPrdDscrpt: '항공 5% 할인, 호텔 10% 할인',
    baselinePerformance: '1000000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.kbcard.com/product/3001-c567',
    maxBenefitLimit: '50000',
    benefit: [
      {
        benefitCtgId: 'CG-2bb85f66311a23d',
        benefitCtgNm: '여행',
        benefitDscrpt: '항공권 5% 할인',
        dscntRate: '5.0',
      },
      {
        benefitCtgId: 'CG-3cc85f66311a23d',
        benefitCtgNm: '숙박',
        benefitDscrpt: '호텔 10% 할인',
        dscntRate: '10.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: 'KB국민',
        cardIssuerLogoUrl: 'https://www.example.com/logo/kb.png',
      },
    ],
  },
  {
    cardUniqueNo: '1003112315236126',
    cardPrdNm: '신한카드 플러스',
    cardPrdDscrpt: '편의점 5% 할인, 영화 20% 할인',
    baselinePerformance: '400000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.shinhancard.com/product/4001-d890',
    maxBenefitLimit: '15000',
    benefit: [
      {
        benefitCtgId: 'CG-4dd85f66311a23d',
        benefitCtgNm: '생활',
        benefitDscrpt: '편의점 5% 할인',
        dscntRate: '5.0',
      },
      {
        benefitCtgId: 'CG-5ee85f66311a23d',
        benefitCtgNm: '문화',
        benefitDscrpt: '영화관 20% 할인',
        dscntRate: '20.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: '신한',
        cardIssuerLogoUrl: 'https://www.example.com/logo/shinhan.png',
      },
    ],
  },
  {
    cardUniqueNo: '1003112315236127',
    cardPrdNm: '현대카드 네이버페이',
    cardPrdDscrpt: '네이버페이 결제 시 2% 적립',
    baselinePerformance: '300000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.hyundaicard.com/product/5001-e111',
    maxBenefitLimit: '10000',
    benefit: [
      {
        benefitCtgId: 'CG-6ff85f66311a23d',
        benefitCtgNm: '결제',
        benefitDscrpt: '네이버페이 2% 적립',
        dscntRate: '2.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: '현대',
        cardIssuerLogoUrl: 'https://www.example.com/logo/hyundai.png',
      },
    ],
  },
  {
    cardUniqueNo: '1003112315236128',
    cardPrdNm: '하나카드 유학',
    cardPrdDscrpt: '해외 결제 3% 캐시백',
    baselinePerformance: '900000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.hanacard.co.kr/product/6001-f222',
    maxBenefitLimit: '30000',
    benefit: [
      {
        benefitCtgId: 'CG-7gg85f66311a23d',
        benefitCtgNm: '해외',
        benefitDscrpt: '해외 결제 3% 캐시백',
        dscntRate: '3.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: '하나',
        cardIssuerLogoUrl: 'https://www.example.com/logo/hana.png',
      },
    ],
  },
  {
    cardUniqueNo: '1003112315236129',
    cardPrdNm: 'NH카드 주유',
    cardPrdDscrpt: '주유소 10% 할인',
    baselinePerformance: '350000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.nhcard.com/product/7001-g333',
    maxBenefitLimit: '20000',
    benefit: [
      {
        benefitCtgId: 'CG-8hh85f66311a23d',
        benefitCtgNm: '교통',
        benefitDscrpt: '주유소 10% 할인',
        dscntRate: '10.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: 'NH농협',
        cardIssuerLogoUrl: 'https://www.example.com/logo/nh.png',
      },
    ],
  },
  {
    cardUniqueNo: '1003112315236130',
    cardPrdNm: '우리카드 문화',
    cardPrdDscrpt: '도서·공연 15% 할인',
    baselinePerformance: '250000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.wooricard.com/product/8001-h444',
    maxBenefitLimit: '12000',
    benefit: [
      {
        benefitCtgId: 'CG-9ii85f66311a23d',
        benefitCtgNm: '문화',
        benefitDscrpt: '도서·공연 15% 할인',
        dscntRate: '15.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: '우리',
        cardIssuerLogoUrl: 'https://www.example.com/logo/woori.png',
      },
    ],
  },
  {
    cardUniqueNo: '1003112315236131',
    cardPrdNm: '카카오뱅크 카드',
    cardPrdDscrpt: '편의점 5% 캐시백, 커피 10% 할인',
    baselinePerformance: '280000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.kakaobank.com/product/9001-i555',
    maxBenefitLimit: '15000',
    benefit: [
      {
        benefitCtgId: 'CG-10jj85f66311a23d',
        benefitCtgNm: '생활',
        benefitDscrpt: '편의점 5% 캐시백',
        dscntRate: '5.0',
      },
      {
        benefitCtgId: 'CG-11kk85f66311a23d',
        benefitCtgNm: '생활',
        benefitDscrpt: '커피 10% 할인',
        dscntRate: '10.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: '카카오뱅크',
        cardIssuerLogoUrl: 'https://www.example.com/logo/kakao.png',
      },
    ],
  },
  {
    cardUniqueNo: '1003112315236132',
    cardPrdNm: '토스뱅크 카드',
    cardPrdDscrpt: '모든 가맹점 1% 캐시백',
    baselinePerformance: '150000',
    cardPrdImgUrl: CardImage,
    createAvail: true,
    cardCreateUrl: 'https://www.tossbank.com/product/10001-j666',
    maxBenefitLimit: '5000',
    benefit: [
      {
        benefitCtgId: 'CG-12ll85f66311a23d',
        benefitCtgNm: '일반',
        benefitDscrpt: '모든 가맹점 1% 캐시백',
        dscntRate: '1.0',
      },
    ],
    cardIssuer: [
      {
        cardIssuerNm: '토스뱅크',
        cardIssuerLogoUrl: 'https://www.example.com/logo/toss.png',
      },
    ],
  },
];
