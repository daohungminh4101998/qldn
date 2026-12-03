/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Times New Roman"', 'Times', 'serif'],
      },
      colors: {
        navy: {
          800: '#162B4D',
          900: '#0F1E36',
          950: '#0A1526',
        },
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#1677FF',
          600: '#0958D9',
          700: '#003EB3',
        },
      },
    },
  },
  corePlugins: {
    preflight: false,
  },
  plugins: [],
};
