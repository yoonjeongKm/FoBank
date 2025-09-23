import type {
  AccountNickPatchRequest,
  DisconnectAccountRequest,
  GetMyAccountDetailRequest,
  GetMyAccountListRequest,
  GetMyAccountTransactionDetailRequest,
  GetMyAccountTransactionListRequest,
} from '@/features/asset/types/account/myAcct.request.dto';
import type {
  AccountNickPatchResponse,
  DisconnectAccountResponse,
  GetMyAccountDetailResponse,
  GetMyAccountListResponse,
  GetMyAccountTransactionDetailResponse,
  GetMyAccountTransactionListResponse,
} from '@/features/asset/types/account/myAcct.response.dto';
import axiosInstance from '@/features/shared/api/axiosInstance';

/** Get /api/users/me/accounts?type={type}&page={page}&size={size} 계좌 목록 조회 */
export async function getMyAccountList(params: GetMyAccountListRequest) {
  const { data } = await axiosInstance.get<GetMyAccountListResponse>('/api/users/me/accounts', {
    params,
  });
  return data.data;
}

/** Get /api/users/me/accounts/{acctNo} 계좌 정보 상세 */
export async function getMyAccountDetail({ acctNo }: GetMyAccountDetailRequest) {
  const { data } = await axiosInstance.get<GetMyAccountDetailResponse>(
    `/api/users/me/accounts/${acctNo}`,
  );
  return data.data;
}

/** Get /api/users/me/accounts/{acctNo}/transactions 계좌 거래 목록 조회 */
export async function getMyAccountTransactionList(acctNo: GetMyAccountTransactionListRequest) {
  const { data } = await axiosInstance.get<GetMyAccountTransactionListResponse>(
    `/api/users/me/accounts/${acctNo}/transactions`,
  );
  return data.data;
}

/** Get /api/users/me/accounts/{acctNo}/transactions/{acctTxntUniqueNo} 계좌 거래 상세 조회 */
export async function getMyAccountTransactionDetail({
  acctNo,
  acctTxntUniqueNo,
}: GetMyAccountTransactionDetailRequest) {
  const { data } = await axiosInstance.get<GetMyAccountTransactionDetailResponse>(
    `/api/users/me/accounts/${acctNo}/transactions/${acctTxntUniqueNo}`,
  );
  return data.data;
}

/** Delete /api/users/me/accounts/{acctNo}/nickname 계좌 연결 해제 */
export async function deleteMyAccountNickname(acctNo: DisconnectAccountRequest) {
  const { data } = await axiosInstance.delete<DisconnectAccountResponse>(
    `/api/users/me/accounts/${acctNo}/nickname`,
  );
  return data;
}

/** Patch /api/users/me/accounts/{acctNo} 계좌 별칭 수정 */
export async function updateMyAccountNickname({ acctNo, acctNick }: AccountNickPatchRequest) {
  const { data } = await axiosInstance.patch<AccountNickPatchResponse>(
    `/api/users/me/accounts/${acctNo}`,
    { acctNick },
  );
  return data;
}
