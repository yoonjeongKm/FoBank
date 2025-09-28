import type { QueryClient } from '@tanstack/react-query';

import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';
import { cardQueryKeys } from '@/features/qr/constants/cardQueryKeys';

/**
 * 결제 성공 후 카드 관련 쿼리들을 무효화하는 함수
 * @param qc QueryClient 인스턴스
 * @param cardNo 결제에 사용된 카드 번호 (선택사항)
 */
export function invalidateCardQueries(qc: QueryClient, cardNo?: string) {
  // 1) 전체 자산 목록 갱신 (계좌+카드 통합)
  qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST });
  qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ASSET });

  // 2) 카드 네임스페이스 전체 무효화
  qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.CARD.ROOT });
  qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.CARD.LIST });

  // 3) QR 관련 카드 쿼리 무효화
  qc.invalidateQueries({ queryKey: [cardQueryKeys.CARD] });
  qc.invalidateQueries({ queryKey: [cardQueryKeys.CARD, cardQueryKeys.MY_LIST] });

  // 4) 연결 가능한 카드 목록 갱신
  qc.invalidateQueries({ queryKey: ['available-link-cards'] });

  // 5) 특정 카드가 제공된 경우 해당 카드 관련 쿼리들 무효화
  if (cardNo) {
    // 카드 상세 정보
    qc.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.CARD.DETAIL(cardNo) });

    // 카드 거래내역 관련 쿼리들 (predicate를 사용하여 모든 거래내역 쿼리 무효화)
    qc.invalidateQueries({
      predicate: (q) =>
        Array.isArray(q.queryKey) &&
        q.queryKey[0] === 'ASSET' &&
        q.queryKey[1] === 'CARD' &&
        q.queryKey[2] === cardNo &&
        (q.queryKey[3] === 'TRANSACTIONS' || q.queryKey[3] === 'TRANSACTION'),
    });

    // 합성쿼리 (my-card-tx-and-detail) 무효화
    qc.invalidateQueries({
      predicate: (q) =>
        Array.isArray(q.queryKey) &&
        q.queryKey[0] === 'my-card-tx-and-detail' &&
        q.queryKey[1] === cardNo,
    });
  }
}
