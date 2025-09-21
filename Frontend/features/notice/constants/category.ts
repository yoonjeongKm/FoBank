interface categoryType {
  ctgId: number | undefined;
  ctgNm: string;
}
export const category: categoryType[] = [
  { ctgId: undefined, ctgNm: 'ALL' },
  { ctgId: 1, ctgNm: 'Visa' },
  { ctgId: 2, ctgNm: 'Healthcare' },
  { ctgId: 3, ctgNm: 'Tax' },
  { ctgId: 4, ctgNm: 'Safety' },
  { ctgId: 5, ctgNm: 'Housing' },
  { ctgId: 6, ctgNm: 'Jobs' },
  { ctgId: 7, ctgNm: 'Others' },
];
