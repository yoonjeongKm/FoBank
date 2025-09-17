type Bill = {
  cardTxntUniqueNo: string;
  cardTxntBalance: string;
  cardTxntCreatedAt: string; // "2025-09-01 09:15:12"
  txntCtgNm: string;
};

function groupByDate(billList: Bill[]) {
  const grouped = billList.reduce(
    (acc, bill) => {
      const date = bill.cardTxntCreatedAt.split(' ')[0]; // "2025-09-01"
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(bill);
      return acc;
    },
    {} as Record<string, Bill[]>,
  );

  // 객체 → 배열 변환
  return Object.entries(grouped).map(([date, list]) => ({
    date,
    list,
  }));
}
