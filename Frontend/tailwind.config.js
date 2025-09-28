/** @types {import('tailwindcss').Config} */
const plugin = require('tailwindcss/plugin');

// px → rem 변환(기본 16px = 1rem)
const toRem = (px) => `${px / 16}rem`;

// "Regular/Medium/Bold" → 숫자 weight
const weightMap = { Regular: '400', Medium: '500', Bold: '700' };

// px, lineHeight%, weight 문자열 → Tailwind 유틸 스타일 객체
const makeFont = (px, lhPercent, weight) => {
  const fontSizeRem = toRem(px);
  const lineHeightRem = toRem((px * lhPercent) / 100);
  return {
    fontSize: fontSizeRem,
    lineHeight: lineHeightRem,
    fontWeight: weightMap[weight] ?? '400',
  };
};

module.exports = {
  content: [
    './App.tsx',
    './components/**/*.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
    './features/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Pretendard', 'system-ui', 'sans-serif'],
      },
      colors: {
        primaryBlue1: '#4A84FF', // 브랜드 대표색, 버튼(default), 강조 문구
        primaryBlue2: '#246EFF', // 버튼(active), 출금, 하락
        errorColor: '#DD5657', // 경고, 상승, 탈퇴, 입금, 삭제
        backGroundColor1: '#FFFFFF', // 섹션 존재X -> 배경색, 섹션 존재 -> 섹션색
        backGroundColor2: '#ECF0FB', // 섹션 존재 -> 배경색
        customGray1: '#8C8C8C', // Disabled 버튼의 문구, 상태
        customGray2: '#D9D9D9',
        customGray3: '#F5F5F5', // 로고 배경
        grayText:'#919191', //텍스트 글씨
        grayBackground: '#DBDBDB',
      },
    },
  },
  plugins: [
    // Text 사이즈 정의
    plugin(function ({ addUtilities }) {
      const textUtils = {
        // Display (32px, 140%)
        '.display-xxl-bold': makeFont(32, 140, 'Bold'),
        '.display-xxl-medium': makeFont(32, 140, 'Medium'),
        '.display-xxl-regular': makeFont(32, 140, 'Regular'),

        // Title
        // 24px, 140%
        '.title-xl-bold': makeFont(24, 140, 'Bold'),
        '.title-xl-medium': makeFont(24, 140, 'Medium'),
        '.title-xl-regular': makeFont(24, 140, 'Regular'),
        // 20px, 140%
        '.title-lg-bold': makeFont(20, 140, 'Bold'),
        '.title-lg-medium': makeFont(20, 140, 'Medium'),
        '.title-lg-regular': makeFont(20, 140, 'Regular'),

        // Body
        // 18px, 150%
        '.body-md-bold': makeFont(18, 150, 'Bold'),
        '.body-md-medium': makeFont(18, 150, 'Medium'),
        '.body-md-regular': makeFont(18, 150, 'Regular'),
        // 16px, 150%
        '.body-sm-bold': makeFont(16, 150, 'Bold'),
        '.body-sm-medium': makeFont(16, 150, 'Medium'),
        '.body-sm-regular': makeFont(16, 150, 'Regular'),
        // 14px, 150%
        '.body-xs-bold': makeFont(14, 150, 'Bold'),
        '.body-xs-medium': makeFont(14, 150, 'Medium'),
        '.body-xs-regular': makeFont(14, 150, 'Regular'),
        // 12px, 150%
        '.body-xxs-bold': makeFont(12, 150, 'Bold'),
        '.body-xxs-medium': makeFont(12, 150, 'Medium'),
        '.body-xxs-regular': makeFont(12, 150, 'Regular'),

        // Caption (8px, 150%)
        '.caption-bold': makeFont(8, 150, 'Bold'),
        '.caption-medium': makeFont(8, 150, 'Medium'),
        '.caption-regular': makeFont(8, 150, 'Regular'),
      };

      addUtilities(textUtils, ['responsive']);
    }),
  ],
};
