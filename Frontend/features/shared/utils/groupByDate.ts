import dayjs from 'dayjs';

/**
 * 거래내역을 날짜별로 그룹핑하는 유틸리티 함수
 * @param billList - 거래내역 배열
 * @param dateField - 날짜 필드명 (기본값: 'cardTxntCreatedAt')
 * @returns 날짜별로 그룹핑된 거래내역 배열
 */
type DateField = 'cardTxntCreatedAt' | 'acctTxntCreatedAt';

export function groupByDate<T extends Record<string, any>>(
  billList: T[],
  dateField: Extract<keyof T, DateField> = 'cardTxntCreatedAt' as Extract<keyof T, DateField>,
) {
  const grouped = billList.reduce(
    (acc, bill) => {
      const date = String(bill[dateField]).split(' ')[0]; // "2025-09-01"
      if (!acc[date]) acc[date] = [];
      acc[date].push(bill);
      return acc;
    },
    {} as Record<string, T[]>,
  );

  // 날짜순 정렬 (최신순 ↓)
  return Object.entries(grouped)
    .sort(([a], [b]) => (dayjs(b).isAfter(dayjs(a)) ? 1 : -1))
    .map(([date, list]) => ({ date, list }));
}
