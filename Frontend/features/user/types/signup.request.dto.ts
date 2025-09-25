// 약관 동의 타입
interface Agreement {
  agrmId: number;
  agrmCode: string;
  agrmType: string;
  title: string; // 동의 앞부분 (ex: 서비스 이용약관)
  content: string; // 나머지 약관 전문
  isRequired: boolean;
  isAgreed: boolean;
  agreedAt: string;
}

// 최종 회원가입 Request 타입 (flat 구조)
export interface SignupRequest {
  tempKey: string; // 임시 인증 키
  email: string; // 이메일
  phoneNo?: string; // 전화번호 (선택)
  firstNm: string; // 이름
  middleNm?: string; // 중간 이름 (선택)
  lastNm: string; // 성
  nationality?: string; // 국적 (예: KOR)
  arcNo: string; // 외국인 등록번호
  arcSerialNo?: string; // ARC 일련번호
  arcGender?: string; // 성별 (M/F 등)
  arcVisaType?: string; // 비자 타입 (예: D-2)
  arcIssueDate: string; // 발급일 ("YYYY-MM-DD")
  arcExpiryDate?: string; // 만료일 ("YYYY-MM-DD")
  arcIssuingAuth?: string; // 발급 기관
  pinCode: string; // PIN 코드 (암호화 전 평문)
  preferredLang: string; // 선호 언어 (ko-KR, en-US 등)
  primaryAcctId?: number; // 기본 계좌 ID
  primaryCardId?: number; // 기본 카드 ID
  agreements: Agreement[]; // 약관 동의 내역
}
