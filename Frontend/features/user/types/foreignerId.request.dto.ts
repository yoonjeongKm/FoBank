export interface ForeignerIdVerifyRequest {
  arcNo: string; // 외국인등록번호 (13자리)
  arcIssueDate: string; // 발급일자 (YYYY-MM-DD)
  arcSerialNo?: string; // 일련번호 (선택)
}
