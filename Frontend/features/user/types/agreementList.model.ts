// API 서버 전송용 타입
export interface Agreement {
  agrmId: number; // 약관 ID
  isAgreed: boolean; // 동의 여부
  agreedAt: string; // 동의 시각 (ISO8601)
}

// UI + 서버용 확장 타입
export interface AgreementItem extends Agreement {
  title: string; // 약관 제목
  required: boolean; // 필수 여부
  detail: string; // 약관 전문
}

// AgreementModal 컴포넌트 props 타입
export interface AgreementListProps {
  agreements: AgreementItem[]; // 약관 리스트
  onChange: (id: number, value: boolean) => void; // 개별 항목 토글
  onChangeAll: (value: boolean) => void; // 전체 동의 토글
}
