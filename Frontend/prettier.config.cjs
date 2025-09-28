/** @types {import("prettier").Config} */ // JSDoc 타입 힌트: 편집기에서 자동완성/검사 지원
module.exports = {
  // CommonJS로 Prettier 설정 객체를 export

  printWidth: 100, // 한 줄 최대 길이 기준(기본 80). 넘으면 Prettier가 자동 개행 시도
  // (문자열 리터럴/URL 등은 임의로 쪼개지지 않을 수 있음)

  tabWidth: 2, // 들여쓰기 폭 = 공백 2칸 (useTabs 옵션이 false일 때 적용)

  semi: true, // 문장 끝에 세미콜론 추가(일관성/ASi 이슈 예방)

  singleQuote: true, // JS/TS에서 작은따옴표(') 사용
  // JSX 속성 따옴표는 아래 jsxSingleQuote로 별도 제어

  trailingComma: 'all', // 가능한 모든 곳에 후행 쉼표 추가(객체/배열/인수 등)
  // git diff가 깔끔해지고 줄 추가/삭제 시 충돌 감소

  bracketSpacing: true, // 객체 리터럴 중괄호 안에 공백 추가: { foo: bar } (false면 {foo: bar})

  arrowParens: 'always', // 화살표 함수 단일 매개변수에도 괄호 항상 사용: (x) => x
  // 코드 모드/자동 리팩토링 시 안정적

  jsxSingleQuote: false, // JSX/TSX에서는 큰따옴표(") 사용 (true면 '으로 통일)

  endOfLine: 'lf', // 줄바꿈 문자 통일(LF). OS간(CRLF vs LF) 차이로 인한 diff/충돌 방지
  // Windows에서도 저장 시 LF로 포맷됨

  plugins: ['prettier-plugin-tailwindcss'], // Tailwind 유틸리티 클래스 자동 정렬 플러그인
  // className(또는 clsx/cva 등) 안의 유틸 순서를 일관되게 정리
};
