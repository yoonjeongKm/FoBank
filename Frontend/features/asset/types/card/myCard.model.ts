import type { ImageSourcePropType } from 'react-native';

/**
 * Card : 카드정보
 * - cardNo : 카드 번호
 * - accNo : 출금 계좌 번호
 * - wthdDate : 출금일
 * - cardNick : 카드 별칭
 * - cvc : cvc 번호
 * - cardPrdImgUrl : 카드 상품이미지 url
 */
export interface Card {
  cardId: number;
  cardNo: string;
  accNo: string;
  wthdDate: string;
  cardNick: string;
  cvc: string;
  cardPrdImgUrl: string | null;
}

/**
 * CardTxntList : 카드 거래 목록
 * - cardTxntUniqueNo : 거래 고유 번호
 * - cardTxntBalance : 거래금액
 * - cardTxntCreatedAt : 거래 날짜
 * - txntCtgNm : 거래 카테고리명
 * - mchtNm : 가맹점 명
 */
export interface CardTxntList {
  cardTxntUniqueNo: string;
  cardTxntBalance: string;
  cardTxntCreatedAt: string;
  txntCtgNm: string;
  mchtNm: string;
}

/**
 * merchant : 가맹점
 * - mchtCtgNm : 가맹점 카테고리명
 * - mchtNm : 가맹점 명
 */
export interface merchant {
  mchtCtgNm: string | null;
  mchtNm: string | null;
}

/**
 * benefit : 카드 혜택
 * - benefitCtgId : 카드 혜택 카테고리 ID
 * - benefitCtgNm : 카드 혜택 카테고리 이름
 * - benefitCtgNmEn : 카드 혜택 카테고리 영문 이름
 * - benefitDscrpt : 혜택 설명
 * - dscntRate : 할인율
 */
export interface benefit {
  benefitCtgId: string;
  benefitCtgNm: string;
  benefitCtgNmEn: string;
  benefitDscrpt: string;
  dscntRate: string;
}

/**
 * cardIssuer : 카드사
 * - cardIssuerNmEn : 카드사 영문명
 * - cardIssuerLogoUrl : 카드사 로고 이미지 주소
 */
export interface cardIssuer {
  cardIssuerNmEn: string;
  cardIssuerLogoUrl: ImageSourcePropType | null;
}
