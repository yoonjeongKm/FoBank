// API 서버 전송용 타입 (UserAgreementRequestDTO 대응)
export interface Agreement {
  agrmId: number; // 약관 ID
  isAgreed: boolean; // 동의 여부
  agreedAt: string; // 동의 시각 (ISO8601)
}

// UI + 서버용 확장 타입 (AgreementResponseDTO + isAgreed/동의일시)
export interface AgreementItem extends Agreement {
  agrmCode: string; // 약관 코드 (예: TERMS_001)
  agrmContent: string; // 약관 전문
  agrmType: string; // 약관 타입 (SERVICE, PRIVACY, MARKETING)
  isRequired: boolean; // 필수 여부
}

// AgreementModal 컴포넌트 props 타입
export interface AgreementListProps {
  agreements: AgreementItem[]; // 약관 리스트
  onChange: (id: number, value: boolean) => void; // 개별 항목 토글
  onChangeAll: (value: boolean) => void; // 전체 동의 토글
}
