import { useQuery } from '@tanstack/react-query';

import { getMyAccountList } from '@/features/asset/api/asset.api';
import { getMyCardList } from '@/features/asset/api/card.api';
import { assetQueryKeys } from '@/features/asset/constants/assetQueryKeys';
import type { GetMyAccountListRequest } from '@/features/asset/types/account/myAcct.request.dto';
import type { GetMyAccountListResponse } from '@/features/asset/types/account/myAcct.response.dto';
import type { GetMyCardListRequest } from '@/features/asset/types/card/myCard.request.dto';
import type { GetMyCardListResponse } from '@/features/asset/types/card/myCard.response.dto';

// 자산 리스트 한번에 캐싱해주는 query
export function useMyAssetList(
  accountParams: GetMyAccountListRequest,
  cardParams: GetMyCardListRequest,
) {
  return useQuery({
    queryKey: [assetQueryKeys.ASSET, assetQueryKeys.MY_ASSET_LIST, accountParams, cardParams],
    queryFn: async () => {
      const [accountRes, cardRes] = await Promise.all([
        getMyAccountList(accountParams), // 내 계좌 목록
        getMyCardList(cardParams), // 내 카드 목록
      ]);

      return {
        accounts: accountRes,
        cards: cardRes,
      };
    },
  });
}

// 내 계좌 리스트만 캐싱해주는 query
export function useMyAccountList(params: GetMyAccountListRequest) {
  return useQuery<GetMyAccountListResponse['data']>({
    queryKey: [assetQueryKeys.ASSET, assetQueryKeys.MY_ACCOUNT_LIST, params],
    queryFn: () => getMyAccountList(params),
  });
}

// 내 카드 리스트만 캐싱해주는 query
export function useMyCardList(params: GetMyCardListRequest) {
  return useQuery<GetMyCardListResponse['data']>({
    queryKey: [assetQueryKeys.ASSET, assetQueryKeys.MY_CARD_LIST, params],
    queryFn: () => getMyCardList(params),
  });
}
