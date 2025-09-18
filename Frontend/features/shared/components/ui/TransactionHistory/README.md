/**
* TransactionHistory
* --------------------------------------------------------------------
* 날짜별(YYYY-MM-DD)로 그룹화된 거래내역을 타임라인 형태로 보여주는 UI 컴포넌트.
* 부모에서 ScrollView/FlatList로 감싸서 사용하세요.
*
* ✅ Props
* - groupedBills: TransactionGroup[]
*    날짜별 그룹 배열.
*    [{ date: "2025-09-12", list: TransactionItem[] }, ...] 형태.
*
* - type: 'card' | 'account'
*    렌더링에 사용할 필드 세트를 선택합니다.
*    'card'  → cardTxntUniqueNo / cardTxntCreatedAt / cardTxntBalance / mchtNm
*    'account' → acctTxntUniqueNo / acctTxntCreatedAt / acctTxntBalance / txntCounterpartyNm
*
* - onPressItem?: (bill: TransactionItem) => void
*    각 거래 아이템을 탭했을 때 호출되는 콜백.
*
* - previousBalance?: number
*    (옵션) 계좌(history type='account')에서 “이전 잔액” 표시에 사용할 수 있는 값.
*    ※ 현재 컴포넌트 내부에서는 balanceAfter를 우선 사용하므로, 필요 시 UI를 확장해 활용하세요.
*
* ✅ 데이터 타입(참고)
* interface TransactionItem {
*   // 카드
*   cardTxntUniqueNo?: string;        // 거래 고유번호
*   cardTxntBalance?: string;         // 거래금액
*   cardBillStatementStatus?: string; // 결제 상태
*   cardTxntCreatedAt?: string;       // "YYYY-MM-DD HH:mm:ss"
*   txntCtgNm?: string;               // 카테고리명
*   mchtNm?: string;                  // 가맹점명
*   mchtCtgNm?: string;               // 가맹점 카테고리명
*   // 계좌
*   acctTxntUniqueNo?: string;        // 거래 고유번호
*   acctTxntType?: string;            // WITHDRAWAL | DEPOSIT ...
*   acctTxntBalance?: string;         // 거래금액
*   balanceAfter?: string;            // 거래 후 잔액
*   txntCounterpartyAcct?: string;    // 상대 계좌
*   txntCounterpartyNm?: string;      // 상대 이름
*   acctTxntCreatedAt?: string;       // "YYYY-MM-DD HH:mm:ss"
* }
*
* interface TransactionGroup {
*   date: string;               // "YYYY-MM-DD"
*   list: TransactionItem[];
* }
*
* ✅ 의존 유틸
* - formatDateTime(input: string): { day: string; time: string }
*   예) formatDateTime("2025-09-12")    → { day: "2025-09-12", time: "" }
*       formatDateTime("2025-09-12 09:45:12") → { day: "2025-09-12", time: "09:45" }
*
* ✅ 사용 예시 (카드 내역)
* import TransactionHistory from './TransactionHistory';
* import { groupByDate } from '@/features/shared/utils/groupBillsByDate';
* import { cardTxntList } from '@/features/asset/api/cardBillList.mock';
*
* // 1) API/목데이터 → TransactionItem[]
* const items: TransactionItem[] = cardTxntList as any;
*
* // 2) 날짜별 그룹 변환
* const groupedBills = groupByDate(items); // [{ date, list }, ...]
*
* // 3) 렌더
* <ScrollView>
*   <TransactionHistory
*     groupedBills={groupedBills}
*     type="card"
*     onPressItem={(bill) => console.log('clicked', bill)}
*   />
* </ScrollView>
*
* ✅ 사용 예시 (계좌 내역)
* const accountItems: TransactionItem[] = mapRawToItems(raw); // acct* 필드 채워진 형태
* const grouped = groupByDate(accountItems);
* <TransactionHistory groupedBills={grouped} type="account" />
*
* ✅ groupByDate 유틸 예시
* export function groupByDate(items: TransactionItem[]) {
*   const map: Record<string, TransactionItem[]> = {};
*   for (const it of items) {
*     const createdAt = it.cardTxntCreatedAt ?? it.acctTxntCreatedAt ?? '';
*     const date = createdAt.split(' ')[0] || ''; // "YYYY-MM-DD"
*     if (!map[date]) map[date] = [];
*     map[date].push(it);
*   }
*   // 필요 시 날짜 최신순 정렬
*   return Object.entries(map)
*     .sort(([a], [b]) => b.localeCompare(a)) // "2025-09-13" → "2025-09-12"
*     .map(([date, list]) => ({ date, list }));
* }
*
* ✅ 스타일/환경
* - className 기반 스타일을 쓰므로 NativeWind(or 유사 라이브러리) 설정이 필요합니다.
* - 큰 데이터셋이면 SectionList로 대체해 성능 최적화하세요.
*
* ✅ 주의사항
* - 'type'에 맞는 필드가 비어 있으면 표시가 공백일 수 있습니다(예: mchtNm/txntCounterpartyNm).
* - getTransactionId가 key로 쓰이므로 id 중복이 없도록 보장해야 합니다.
    */