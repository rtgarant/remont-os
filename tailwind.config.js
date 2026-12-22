/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F6F2',
        surface: '#FFFFFF',
        ink: '#20211F',
        muted: '#85857F',
        line: '#E7E4DC',
        'line-soft': '#F0EEE8',
        forest: {
          DEFAULT: '#24382F',
          hover: '#1B2C25',
          soft: '#EAF0EC',
          mid: '#3C594B',
        },
        cream: '#F4F1E8',
        success: {
          DEFAULT: '#3E6B52',
          soft: '#EBF2ED',
        },
        warning: {
          DEFAULT: '#9A6A24',
          soft: '#F8F0E2',
        },
        danger: {
          DEFAULT: '#A44A40',
          soft: '#F8EBE9',
        },
        info: {
          DEFAULT: '#4E6476',
          soft: '#EDF1F4',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Inter Tight Variable"', '"Inter Tight"', '"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(32, 33, 31, 0.04), 0 1px 1px rgba(32, 33, 31, 0.02)',
        lift: '0 8px 24px -8px rgba(32, 33, 31, 0.14), 0 2px 6px rgba(32, 33, 31, 0.04)',
        dialog: '0 24px 64px -16px rgba(20, 22, 20, 0.28), 0 4px 12px rgba(20, 22, 20, 0.08)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'slide-in-up': {
          from: { transform: 'translateY(16px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'toast-in': {
          from: { transform: 'translateY(10px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'scale-in': {
          from: { transform: 'scale(0.98)', opacity: '0' },
          to: { transform: 'scale(1)', opacity: '1' },
        },
        'bar-grow': {
          from: { width: '0%' },
        },
        'drawer-up': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 180ms ease-out both',
        'slide-in-right': 'slide-in-right 260ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-in-up': 'slide-in-up 220ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'toast-in': 'toast-in 200ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scale-in 160ms ease-out both',
        'bar-grow': 'bar-grow 600ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'drawer-up': 'drawer-up 260ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
