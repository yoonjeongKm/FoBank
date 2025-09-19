import BankLogoImage from '@/assets/png/mockAccountImage.png';
import type { AcctProduct } from '@/features/recommend/types/account/accountPrd.model';

export const mockAccountPrdList: AcctProduct[] = [
  {
    acctPrdId: 1,
    acctPrdNm: '한국은행 수시입출금 상품명',
    basisInterRate: '3.0%',
    maxInterRate: '5.4%',
    bank: {
      bankCode: '001',
      bankNm: '한국은행',
      bankNmEn: 'Korea Bank',
      bankLogoUrl: BankLogoImage,
    },
  },
  {
    acctPrdId: 2,
    acctPrdNm: 'KB국민 자유적금',
    basisInterRate: '2.5%',
    maxInterRate: '4.2%',
    bank: {
      bankCode: '002',
      bankNm: 'KB국민은행',
      bankNmEn: 'KB Kookmin Bank',
      bankLogoUrl: BankLogoImage,
    },
  },
  {
    acctPrdId: 3,
    acctPrdNm: '신한 마이포켓 예금',
    basisInterRate: '2.8%',
    maxInterRate: '4.8%',
    bank: {
      bankCode: '003',
      bankNm: '신한은행',
      bankNmEn: 'Shinhan Bank',
      bankLogoUrl: BankLogoImage,
    },
  },
  {
    acctPrdId: 4,
    acctPrdNm: '우리 든든적금',
    basisInterRate: '2.2%',
    maxInterRate: '4.5%',
    bank: {
      bankCode: '004',
      bankNm: '우리은행',
      bankNmEn: 'Woori Bank',
      bankLogoUrl: BankLogoImage,
    },
  },
  {
    acctPrdId: 5,
    acctPrdNm: '하나 청년 희망예금',
    basisInterRate: '3.1%',
    maxInterRate: '5.0%',
    bank: {
      bankCode: '005',
      bankNm: '하나은행',
      bankNmEn: 'Hana Bank',
      bankLogoUrl: BankLogoImage,
    },
  },
  {
    acctPrdId: 6,
    acctPrdNm: '농협 NH올원통장',
    basisInterRate: '2.0%',
    maxInterRate: '3.8%',
    bank: {
      bankCode: '006',
      bankNm: '농협은행',
      bankNmEn: 'NH Nonghyup Bank',
      bankLogoUrl: BankLogoImage,
    },
  },
  {
    acctPrdId: 7,
    acctPrdNm: '카카오뱅크 세이프박스',
    basisInterRate: '2.7%',
    maxInterRate: '4.3%',
    bank: {
      bankCode: '007',
      bankNm: '카카오뱅크',
      bankNmEn: 'KakaoBank',
      bankLogoUrl: BankLogoImage,
    },
  },
  {
    acctPrdId: 8,
    acctPrdNm: '토스뱅크 자유저축예금',
    basisInterRate: '2.9%',
    maxInterRate: '4.6%',
    bank: {
      bankCode: '008',
      bankNm: '토스뱅크',
      bankNmEn: 'Toss Bank',
      bankLogoUrl: BankLogoImage,
    },
  },
  {
    acctPrdId: 9,
    acctPrdNm: '케이뱅크 플러스통장',
    basisInterRate: '2.6%',
    maxInterRate: '4.1%',
    bank: {
      bankCode: '009',
      bankNm: '케이뱅크',
      bankNmEn: 'K Bank',
      bankLogoUrl: BankLogoImage,
    },
  },
  {
    acctPrdId: 10,
    acctPrdNm: 'IBK기업 자유예금',
    basisInterRate: '2.4%',
    maxInterRate: '4.0%',
    bank: {
      bankCode: '010',
      bankNm: 'IBK기업은행',
      bankNmEn: 'IBK Industrial Bank',
      bankLogoUrl: BankLogoImage,
    },
  },
];
