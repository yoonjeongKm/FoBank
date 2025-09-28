import type { ImageSourcePropType } from 'react-native';

/**
 * 계좌 상품
 * - acctPrdId :계좌 상품 고유 번호
 * - acctPrdNm : 계좌 상품명
 * - basisInterRate : 기본 금리
 * - maxInterRate : 최고 금리
 * - bank : 은행 정보
 */
export interface AcctProduct {
  acctPrdId: number;
  acctPrdUniqueNo: string;
  acctPrdNm: string;
  basisInterRate: string;
  maxInterRate: string | null;
  bank: Bank;
}

/**
 *은행
 * - bankCode : 은행 코드
 * - bankNm : 은행명
 * - bankNmEn : 은행 영어명
 * - bankLogoUrl : 은행 로고 url
 */
export interface Bank {
  bankCode: string;
  bankNm: string;
  bankNmEn: string;
  bankLogoUrl: string | null; // 추후에 수정
}
