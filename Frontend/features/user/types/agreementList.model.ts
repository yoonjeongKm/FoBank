// API 서버 전송용 타입 (UserAgreementRequestDTO 대응)
export interface Agreement {
  agrmId: number; // 약관 ID
  isAgreed: boolean; // 동의 여부
  agreedAt: string; // 동의 시각 (ISO8601)
}

// UI + 서버 확장 타입
export interface AgreementItem extends Agreement {
  agrmCode: string; // 코드 (예: COMMON_01)
  agrmType: string; // SERVICE, PRIVACY 등
  isRequired: boolean; // 필수 여부
  title: string; // 약관 제목 (예: "서비스 이용약관")
  content: string; // 약관 전문
  prefix: string; // agrmCode에서 _ 앞부분 (예: COMMON, ASSET, TRANSFER)
}

// AgreementModal 컴포넌트 props 타입
export interface AgreementListProps {
  agreements: AgreementItem[];
  onChange: (id: number, value: boolean) => void;
  onChangeAll: (value: boolean) => void;
}
