import {
  GetCardTransactionDetailRequest,
  GetCardTransactionListRequest,
  GetMyCardDetailRequest,
  GetMyCardListRequest,
  PostCardLinkRequest,
} from '@/features/asset/types/card/myCard.request.dto';
import {
  GetAvailableLinkCardListResponse,
  GetCardTransactionDetailResponse,
  GetCardTransactionListResponse,
  GetMyCardDetailResponse,
  GetMyCardListResponse,
  PostCardLinkResponse,
  PrimaryCardPatchResponse,
} from '@/features/asset/types/card/myCard.response.dto';
import axiosInstance from '@/features/shared/api/axiosInstance';
import { PrimaryAccountPatchResponse } from '@/features/asset/types/account/myAcct.response.dto';

/** Get /api/users/me/cards 카드 목록 조회 */
export async function getMyCardList(params: GetMyCardListRequest) {
  const { data } = await axiosInstance.get<GetMyCardListResponse>('/api/users/me/cards', {
    params,
  });
  return data.data;
}

/** Get /api/users/me/cards/{cardNo} 카드 상세 조회 */
export async function getMyCardDetail({ cardNo }: GetMyCardDetailRequest) {
  const { data } = await axiosInstance.get<GetMyCardDetailResponse>(
    `/api/users/me/cards/${cardNo}`,
  );
  return data.data;
}

/** Get /api/users/me/cards/{cardNo}/transactions 카드 사용 내역 목록 조회 */
export async function getMyCardTransactionList({
  cardNo,
  startDate,
  endDate,
}: GetCardTransactionListRequest) {
  const { data } = await axiosInstance.get<GetCardTransactionListResponse>(
    `/api/users/me/cards/${cardNo}/transactions`,
    {
      params: {
        startDate,
        endDate,
      },
    },
  );
  return data.data;
}

/** Get /api/users/me/cards/{cardNo}/transactions/{transactionUniqueNo} 카드 사용 내역 상세 조회 */
export async function getMyCardTransactionDetail({
  cardNo,
  transactionUniqueNo,
}: GetCardTransactionDetailRequest) {
  const { data } = await axiosInstance.get<GetCardTransactionDetailResponse>(
    `/api/users/me/cards/${cardNo}/transactions/${transactionUniqueNo}`,
  );
  return data.data;
}

export async function getAvailableLinkCardList() {
  const { data } = await axiosInstance.get<GetAvailableLinkCardListResponse>(
    '/api/users/me/cards/available',
  );
  return data.data;
}

export async function LinkCard(cardList: PostCardLinkRequest) {
  const { data } = await axiosInstance.post<PostCardLinkResponse>('/api/users/me/cards', cardList);
  return data.data;
}

export async function updateMainCard(cardId: number) {
  const { data } = await axiosInstance.patch<PrimaryCardPatchResponse>('/api/user/profile', {
    phoneNo: null,
    firstNm: null,
    middleNm: null,
    lastNm: null,
    email: null,
    preferredLang: null,
    primaryAcctId: null,
    primaryCardId: cardId,
  });
  return data.data;
}
