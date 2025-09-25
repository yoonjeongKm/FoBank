import { ASSET_QUERY_KEYS } from "@/features/asset/constants/assetQueryKeys";
import { QueryClient } from "@tanstack/react-query";
import { accountQueryKeys } from "./useMyAccountQuery";

export function invalidateAccountQueries(
  qc: QueryClient,
  opts?: { fromAcctNo?: string }
) {
  const from = opts?.fromAcctNo;

  // 0) 상단 집계/요약 먼저
  qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST });
  qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ASSET });

  // 1) ACCOUNT 네임스페이스 전체 (LIST/DETAIL/TRANSACTIONS/…)
  qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.ROOT });

  // 2) 레거시(예전 키셋) 루트도 한 번
  qc.invalidateQueries({ queryKey: [accountQueryKeys.ACCOUNT] });

  // 3) 리스트는 고정키이므로 명시
  qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.LIST });
  qc.invalidateQueries({ queryKey: [accountQueryKeys.ACCOUNT, accountQueryKeys.LIST] });

  if (from) {
    // 4) 상세는 정확 키로
    qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.DETAIL(from) });
    qc.invalidateQueries({
      queryKey: [accountQueryKeys.ACCOUNT, accountQueryKeys.DETAIL, from],
    });

    // 5) 거래 목록/상세/합성쿼리 — acctNo만 맞으면 필터(기간/타입) 다양해도 전부 무효화
    qc.invalidateQueries({
      predicate: (q) =>
        Array.isArray(q.queryKey) &&
        q.queryKey[0] === 'ASSET' &&
        q.queryKey[1] === 'ACCOUNT' &&
        (
          // TRANSACTIONS(acctNo, start, end, type?)
          (q.queryKey[2] === 'TRANSACTIONS' && q.queryKey[3] === from) ||
          // TRANSACTION_DETAIL(acctNo, txntNo)
          (q.queryKey[2] === 'TRANSACTION_DETAIL' && q.queryKey[3] === from) ||
          // TX_AND_DETAIL(acctNo, start, end, type?) — 만약 네임스페이스로 옮긴 경우
          (q.queryKey[2] === 'TX_AND_DETAIL' && q.queryKey[3] === from)
        ),
    });

    // 6) 합성쿼리를 과거에 커스텀 키로 썼다면(예: 'my-account-tx-and-detail') 백호환
    qc.invalidateQueries({
      predicate: (q) =>
        Array.isArray(q.queryKey) &&
        q.queryKey[0] === 'my-account-tx-and-detail' &&
        q.queryKey[1] === from,
    });

  }
}