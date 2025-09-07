/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './components/**/*.{js,jsx,ts,tsx}', './app/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        customOrange: {
          100: '#FFF7F1',
          200: '#FFDEC6',
          300: '#FFB884',
          600: '#FF6B57',
        },
        customRed: {
          100: '#FFDFDF',
          200: '#FF5F5F',
        },
        customGray: {
          100: '#F6F6F6',
          200: '#E2E8F0',
          300: '#D1D5DB',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
        },
      },
    },
  },
  plugins: [],
};
