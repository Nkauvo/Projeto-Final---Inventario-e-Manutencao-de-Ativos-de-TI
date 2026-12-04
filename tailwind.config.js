/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0B1F4B', 700: '#12306E', 50: '#EEF3FC' },
        brand: { DEFAULT: '#2563EB', dark: '#1D4ED8' },
      },
      boxShadow: { soft: '0 4px 24px -6px rgba(11,31,75,.12)' },
      keyframes: {
        fadeIn: { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: { fadeIn: 'fadeIn .25s ease-out' },
    },
  },
  plugins: [],
}
