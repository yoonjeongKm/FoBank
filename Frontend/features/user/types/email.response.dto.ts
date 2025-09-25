// 이메일 중복 확인 응답 DTO
export interface EmailCheckResponse {
  email: string; // 검사한 이메일
  available: boolean; // 사용 가능 여부 (true: 가능, false: 중복)
}
