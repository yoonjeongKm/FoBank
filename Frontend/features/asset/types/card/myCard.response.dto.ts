import type { ImageSourcePropType } from 'react-native';

import type { benefit, Card, cardIssuer, merchant } from '@/features/asset/types/card/myCard.model';

/**
 * 카드 목록 조회 응답 DTO
 * - cardList : 카드 Card[]
 */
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

/**
 * 카드 상세 조회 응답 DTO
 * - benefit: benefit[]
 * - cardIssuer: cardIssuer
 */
export interface GetMyCardDetailResponse {
  status: number;
  message: string;
  data: {
    cardNo: string;
    accNo: string;
    wthdDate: string;
    cardNick: string;
    cvc: string;
    cardPrdImgUrl: string | null;
    benefit: benefit[];
    cardIssuer: cardIssuer;
  };
}

/** 카드 사용 내역 목록 조회 응답 DTO
 * - cardTxntList: Card[];
 */
export interface GetCardTransactionListResponse {
  status: number;
  message: string;
  data: {
    page: number;
    size: number;
    total: number;
    totalCardTxntBalance: string;
    cardTxntList: {
      cardTxntUniqueNo: string;
      cardTxntBalance: string;
      cardTxntCreatedAt: string;
      ctgNmEn: string;
      mchtNm: string;
      mchtNmEn: string;
    }[];
  };
}

/**
 * 카드 사용 내역 상세 조회 응답 DTO
 * - cardTxntUniqueNo : 거래 고유 번호
 * - cardTxntBalance : 거래 금액
 * - cardTxntStatus : 거래 상태
 * - cardBillStatementsStatus : 결제 상태
 * - cardTxntCreatedAt : 거래 날짜
 * - ctgNmEn : 거래 카테고리 영문명
 * - mchtNm : 가맹점 한글명
 * - mchtNmEn : 가맹점 영문명
 */
export interface GetCardTransactionDetailResponse {
  status: number;
  message: string;
  data: {
    cardTxntUniqueNo: string;
    cardTxntBalance: string;
    cardTxntStatus: boolean;
    cardBillStatementsStatus: boolean;
    cardTxntCreatedAt: string;
    ctgNmEn: string;
    mchtNm: string;
    mchtNmEn: string;
  };
}

export interface GetAvailableLinkCardListResponse {
  status: number;
  message: string;
  data: {
    cardNo: string;
    cvc: string;
    cardUniqueNo: string;
    cardIssuerCode: string;
    cardIssuerName: string;
    cardName: string;
    baselinePerformance: string;
    maxBenefitLimit: string;
    cardDescription: string;
    cardExpiryDate: string;
    withdrawalAccountNo: string;
    withdrawalDate: string;
    cardPrdImgUrl: string;
  }[];
}

export interface PostCardLinkResponse {
  status: number;
  message: string;
  data: {
    cardList: {
      cardNo: string;
      accountId: number;
      cardPrdId: number;
      wthdDate: string;
      cardNick: string;
    }[];
  };
}

export interface PrimaryCardPatchResponse {
  status: number;
  message: string;
  data: {
    updatedAt: string;
    updatedFields: {
      cardId: number;
    };
  };
}
