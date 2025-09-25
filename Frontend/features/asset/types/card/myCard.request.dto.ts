/**
 * 카드 목록 조회 요청 DTO
 * - ctg? : 카드 혜택 카테고리
 * - baselinePerformance?: 기준 실적;
 * - dscntRate?: 최소 할인률;
 * - cardIssuerNmEn : 카드 사 영문명
 * - page? : 페이지 번호
 * - size? : 조회수
 * - page, size 둘다 안보내면 전체조회
 */
export interface GetMyCardListRequest {
  ctg?: string;
  baselinePerformance?: string;
  dscntRate?: string;
  cardIssuerNmEn?: string;
  page?: number;
  size?: number;
}

/**
 * 카드 상세 조회 요청 DTO
 * - cardNo : 카드 번호
 */
export interface GetMyCardDetailRequest {
  cardNo: string;
}

/**
 * 카드 사용 내역 목록 조회 요청 DTO * - cardNo : 카드 번호
 */
export interface GetCardTransactionListRequest {
  cardNo: string;
  startDate: string;
  endDate: string;
}

/**
 * 카드 사용 내역 상세 조회 요청 DTO
 * - cardNo : 카드 번호
 * - transactionUniqueNo? : 거래 고유 번호
 */
export interface GetCardTransactionDetailRequest {
  cardNo: string;
  transactionUniqueNo: string;
}

export interface PostCardLinkRequest {
  cardList: {
    cardNo: string;
    cardNick: string;
  }[];
}
