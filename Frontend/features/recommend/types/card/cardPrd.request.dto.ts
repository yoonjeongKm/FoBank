export interface GetCardPrdListRequest {
  ctg: string | null;
  baselinePerformance: string | null;
  dscntRate: string | null;
  cardIssuer: string | null;
  page: number;
  size: number | null; // 디폴트 10
}
