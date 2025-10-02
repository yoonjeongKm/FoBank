import type { AcctProduct, Bank } from '@/features/recommend/types/account/accountPrd.model';

/**
 * 계좌 상품 목록 조회(추천용)
 * - page : 페이지 번호
 * - size : 페이지당 항목 수
 * - total : 총 항목 수
 * - acctPrdList : 계좌 상품 목록
 */
export interface GetAccountPrdListResponse {
  status: number;
  message: string;
  data: {
    page: number;
    size: number;
    total: number;
    acctPrdList: AcctProduct[];
  };
}

/**
 * 계좌 상품 상세 조회(추천용) 응답 DTO
 * - acctPrdId : 계좌 상품 코드
 * - acctNm : 계좌 상품명
 * - acctPrdDscrpt : 계좌 상품 설명
 * - basisInterRate : 기본 금리
 * - maxInterRate : 최고 금리
 * - acctPrdInterRateDscprt : 금리 상세 내용
 * - eligibilityCriteria : 가입 대상
 * - acctCreateUrl : 상품 개설 url
 * - bank : 은행
 */
export interface GetAccountPrdDetailResponse {
  status: number;
  message: string;
  data: {
    acctPrdId: number;
    acctNm: string;
    basisInterRate: string;
    maxInterRate: string;
    acctPrdInterRateDscrpt: string;
    eligibilityCriteria: string;
    acctCreateUrl: string;
    bank: {
      bankNm: string;
      bankNmEn: string;
      bankLogoUrl: string | null;
      bankCode: string;
    };
  };
}
