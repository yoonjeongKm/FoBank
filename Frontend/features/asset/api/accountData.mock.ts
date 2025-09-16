import LogoImage from '@/assets/png/mockAccountImage.png';
import type { GetMyAccountListResponse } from '@/features/asset/types/account/myAcct.response.dto';

export const dummyAccountList: GetMyAccountListResponse['data'] = {
  totalBalance: 50500000, // 전체 계좌 합계 (예시)
  accounts: [
    {
      acctNo: '110-123-456789',
      acctNick: '월급통장',
      acctPrdNm: '우리은행 급여통장',
      acctBalance: '12000000',
      bank: [
        {
          bankNm: '우리은행',
          bankNmEn: 'Woori Bank',
          bankLogoUrl: LogoImage,
        },
      ],
    },
    {
      acctNo: '3333-12-4567890',
      acctNick: '생활비통장',
      acctPrdNm: '카카오뱅크 입출금통장',
      acctBalance: '2500000',
      bank: [
        {
          bankNm: '카카오뱅크',
          bankNmEn: 'KakaoBank',
          bankLogoUrl: LogoImage,
        },
      ],
    },
    {
      acctNo: '1002-456-789123',
      acctNick: '비상금통장',
      acctPrdNm: '신한은행 저축예금',
      acctBalance: '500000',
      bank: [
        {
          bankNm: '신한은행',
          bankNmEn: 'Shinhan Bank',
          bankLogoUrl: LogoImage,
        },
      ],
    },
    {
      acctNo: '120-987-654321',
      acctNick: '적금통장',
      acctPrdNm: '국민은행 자유적금',
      acctBalance: '5000000',
      bank: [
        {
          bankNm: '국민은행',
          bankNmEn: 'KB Kookmin Bank',
          bankLogoUrl: LogoImage,
        },
      ],
    },
    {
      acctNo: '220-456-123789',
      acctNick: '투자계좌',
      acctPrdNm: '하나은행 투자예금',
      acctBalance: '7000000',
      bank: [
        {
          bankNm: '하나은행',
          bankNmEn: 'Hana Bank',
          bankLogoUrl: LogoImage,
        },
      ],
    },
    {
      acctNo: '530-123-000999',
      acctNick: '저축통장',
      acctPrdNm: '농협 일반예금',
      acctBalance: '3000000',
      bank: [
        {
          bankNm: '농협',
          bankNmEn: 'Nonghyup Bank',
          bankLogoUrl: LogoImage,
        },
      ],
    },
    {
      acctNo: '777-888-999111',
      acctNick: '여행적금',
      acctPrdNm: 'SC제일은행 여행적금',
      acctBalance: '2000000',
      bank: [
        {
          bankNm: 'SC제일은행',
          bankNmEn: 'SC First Bank',
          bankLogoUrl: LogoImage,
        },
      ],
    },
    {
      acctNo: '987-654-321000',
      acctNick: '주식계좌',
      acctPrdNm: '미래에셋증권 CMA',
      acctBalance: '8000000',
      bank: [
        {
          bankNm: '미래에셋증권',
          bankNmEn: 'Mirae Asset',
          bankLogoUrl: LogoImage,
        },
      ],
    },
    {
      acctNo: '555-444-333222',
      acctNick: '아이교육비',
      acctPrdNm: 'IBK기업은행 저축예금',
      acctBalance: '1500000',
      bank: [
        {
          bankNm: 'IBK기업은행',
          bankNmEn: 'IBK Bank',
          bankLogoUrl: LogoImage,
        },
      ],
    },
    {
      acctNo: '444-333-222111',
      acctNick: '노후자금',
      acctPrdNm: '부산은행 장기예금',
      acctBalance: '10000000',
      bank: [
        {
          bankNm: '부산은행',
          bankNmEn: 'Busan Bank',
          bankLogoUrl: LogoImage,
        },
      ],
    },
  ],
};
