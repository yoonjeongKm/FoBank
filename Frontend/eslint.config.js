// eslint.config.js — ESLint Flat Config 방식(ESLint v9+)
// Node의 CommonJS(require/module.exports) 문법을 사용합니다.

const { defineConfig } = require('eslint/config'); // Flat Config에서 배열 기반 구성을 도와주는 헬퍼
const expo = require('eslint-config-expo/flat'); // Expo 팀이 제공하는 RN/Expo 맞춤 기본 규칙 세트
const tseslint = require('@typescript-eslint/eslint-plugin'); // TS 전용 ESLint 플러그인(규칙 모음)
const tsparser = require('@typescript-eslint/parser'); // TS 코드를 AST로 파싱할 파서

// ✅ NEW: Prettier 연동(ESLint와 포맷터 충돌 방지 + 포맷 검사)
const eslintPluginPrettier = require('eslint-plugin-prettier'); // Prettier를 ESLint 규칙처럼 실행
const eslintConfigPrettier = require('eslint-config-prettier'); // Prettier와 충돌하는 ESLint 규칙을 비활성화

module.exports = defineConfig([
  // 1) Expo 기본 규칙 세트(React Native/Expo 환경에 최적화)
  //    - JSX, React Hooks, RN 전용 규칙 등이 포함됨
  expo,

  // 2) Prettier와 충돌나는 ESLint 규칙 끄기
  //    - 코드 스타일 관련 ESLint 규칙이 Prettier와 싸우지 않도록 미리 비활성화
  //    - 항상 "기본 규칙" 다음, "개별 규칙" 이전에 배치하는 것이 안전함
  eslintConfigPrettier,

  // 3) TypeScript 전용 설정 블록
  {
    // 이 블록의 규칙/파서는 ts/tsx 파일에만 적용
    files: ['**/*.{ts,tsx}'],

    // TS 파서와 파서 옵션 설정
    languageOptions: {
      parser: tsparser, // TS 코드를 이해할 수 있도록 TS 파서를 사용
      parserOptions: {
        ecmaVersion: 'latest', // 최신 ECMAScript 문법 허용
        sourceType: 'module', // ESM 모듈(import/export) 사용
        // ⚠️ 타입 정보를 활용한 엄격 룰을 쓰고 싶다면:
        // project: ['./tsconfig.eslint.json'],
        // tsconfigRootDir: __dirname,
      },
    },

    // 이 블록에서 사용할 플러그인 등록(키: 식별자, 값: 플러그인 객체)
    plugins: {
      '@typescript-eslint': tseslint, // TS 전용 규칙들(예: no-unused-vars의 TS 버전 등)
      prettier: eslintPluginPrettier, // Prettier를 ESLint 규칙으로 실행
      'simple-import-sort': require('eslint-plugin-simple-import-sort'), // import 정렬 플러그인
    },

    // 실제로 적용할 규칙들
    rules: {
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],

      // ✅ 타입 import 규칙 (separate 방식)
      '@typescript-eslint/consistent-type-imports': [
        'warn',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports',
        },
      ],

      'simple-import-sort/imports': 'warn',
      'simple-import-sort/exports': 'warn',
      'prettier/prettier': [
        'warn',
        {
          endOfLine: 'auto',
        },
      ],
    },
  },

  // 4) 린트 제외(빌드 산출물/캐시 등 불필요 디렉토리)
  {
    ignores: ['dist/*', 'build/*', '.expo/*', 'ios/build/*', 'android/build/*'],
  },
]);
