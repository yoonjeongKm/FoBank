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
  AvailableAccountList,
  DisconnectAccountResponse,
  GetMyAccountDetailResponse,
  GetMyAccountListResponse,
  GetMyAccountTransactionDetailResponse,
  GetMyAccountTransactionListResponse,
  LinkingAccountResponse,
  PrimaryAccountPatchResponse,
} from '@/features/asset/types/account/myAcct.response.dto';
import axiosInstance from '@/features/shared/api/axiosInstance';

/** GET /api/users/me/accounts */
export async function getMyAccountList(params: GetMyAccountListRequest) {
  const { data } = await axiosInstance.get<GetMyAccountListResponse>('/api/users/me/accounts', {
    params,
  });
  return data.data;
}

/** GET /api/users/me/accounts/{acctNo} */
export async function getMyAccountDetail({ acctNo }: GetMyAccountDetailRequest) {
  const { data } = await axiosInstance.get<GetMyAccountDetailResponse>(
    `/api/users/me/accounts/${acctNo}`,
  );
  return data.data;
}

/** GET /api/users/me/accounts/{acctNo}/transactions */
export async function getMyAccountTransactionList({
  acctNo,
  startDate,
  endDate,
  type,
}: GetMyAccountTransactionListRequest) {
  const { data } = await axiosInstance.get<GetMyAccountTransactionListResponse>(
    `/api/users/me/accounts/${acctNo}/transactions`,
    { params: { startDate, endDate, type } },
  );
  return data.data;
}

/** GET /api/users/me/accounts/{acctNo}/transactions/{acctTxntUniqueNo} */
export async function getMyAccountTransactionDetail({
  acctNo,
  acctTxntUniqueNo,
}: GetMyAccountTransactionDetailRequest) {
  const { data } = await axiosInstance.get<GetMyAccountTransactionDetailResponse>(
    `/api/users/me/accounts/${acctNo}/transactions/${acctTxntUniqueNo}`,
  );
  return data.data;
}

/** DELETE /api/users/me/accounts/{acctNo} */
export async function deleteMyAccount(req: DisconnectAccountRequest) {
  const { data } = await axiosInstance.delete<DisconnectAccountResponse>(
    `/api/users/me/accounts/${req.acctNo}`,
  );
  return data.data;
}

/** PATCH /api/users/me/accounts/nickname  (계좌 별칭 수정) */
export async function updateMyAccountNickname({
  acctNo,
  acctNick,
}: AccountNickPatchRequest): Promise<AccountNickPatchResponse> {
  const { data } = await axiosInstance.patch<AccountNickPatchResponse>(
    '/api/users/me/accounts/nickname',
    { acctNo, acctNick }, // body로 전송
  );
  return data;
}

/** GET /api/users/me/accounts/available */
export async function getAvailableAccountList() {
  const { data } = await axiosInstance.get<AvailableAccountList>(
    '/api/users/me/accounts/available',
  );
  return data.data;
}

/** POST /api/users/me/accounts (연동) */
export async function linkingAccount() {
  const { data } = await axiosInstance.post<LinkingAccountResponse>('/api/users/me/accounts');
  return data.data;
}

/** PATCH /api/user/profile (주계좌 변경) */
export async function updateMainAccount(acctId: number) {
  const { data } = await axiosInstance.patch<PrimaryAccountPatchResponse>('/api/user/profile', {
    phoneNo: null,
    firstNm: null,
    middleNm: null,
    lastNm: null,
    email: null,
    preferredLang: null,
    primaryAcctId: acctId,
    primaryCardId: null,
  });
  return data.data;
}

export async function getMyAccountTransactionAllList({
  acctNo,
  startDate,
  endDate,
  type = 'ALL',
}: GetMyAccountTransactionListRequest) {
  const { data } = await axiosInstance.get<GetMyAccountTransactionListResponse>(
    `/api/users/me/accounts/${acctNo}/transactions`,
    { params: { startDate, endDate, type } },
  );
  return data.data;
}
