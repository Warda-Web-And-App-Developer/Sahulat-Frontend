/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        emerald: { DEFAULT: '#059669', dark: '#065F46' },
        gold: { DEFAULT: '#D97706', soft: '#FEF3C7' },
        canvas: '#F8FAFC',
        ink: { DEFAULT: '#0F172A', soft: '#475569' },
        line: '#E2E8F0',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,42,0.04), 0 4px 16px rgba(15,23,42,0.05)',
      },
    },
  },
  plugins: [],
};
