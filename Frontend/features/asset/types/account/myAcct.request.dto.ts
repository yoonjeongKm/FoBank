/** * 내 계좌 목록 조회 요청 DTO * - type : ALL | DEPOSIT | WITHDRAWAL * - page : 페이지 번호(기본값 1) * - size : 페이지 크기(기본값 20) * */
export interface GetMyAccountListRequest {
  page?: number;
  size?: number;
}

/** * 내 계좌 정보 상세 요청 DTO * - acctNo : 계좌번호 */
export interface GetMyAccountDetailRequest {
  acctNo: string;
}

/** * 계좌 거래 목록 조회 요청 DTO * - acctNo : 계좌번호 */
export interface GetMyAccountTransactionListRequest {
  acctNo: string;
  startDate?: string;
  endDate?: string;
  type?: string;
}

/** * 계좌 거래 상세 조회 요청 DTO * - acctNo : 계좌번호 * - acctTxntUniqueNo: 계좌 거래 고유 번호 */
export interface GetMyAccountTransactionDetailRequest {
  acctNo: string;
  acctTxntUniqueNo: string;
}

/** * 계좌 연결 해제 요청 DTO * - acctNo: 계좌번호 */
export interface DisconnectAccountRequest {
  acctNo: string;
}

/** * 계좌 별칭 수정 요청 DTO * - acctNo: 계좌번호(parameter) * - acctNick: 계좌 별칭(body) */
export interface AccountNickPatchRequest {
  acctNo: string;
  acctNick: string;
}

export interface PrimaryAccountPatchRequest {
  phoneNo: null;
  firstNm: null;
  middleNm: null;
  lastNm: null;
  email: null;
  preferredLang: null;
  primaryAcctId: number;
  primaryCardId: null;
}

export interface updatePrimaryAccountResponse {
  status: number;
  message: string;
  data: { updatedAt: string; updatedFields: { newPrimaryAccount: { acctId: number } } };
}
