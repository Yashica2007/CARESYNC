/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0F766E',
          light: '#CCFBF1',
          foreground: '#FFFFFF',
        },
        softblue: '#E0F2FE',
        surface: '#F8FAFC',
        ink: '#0F172A',
        success: '#16A34A',
        warning: '#F59E0B',
        emergency: '#DC2626',
      },
      fontFamily: {
        sans: [
          '"Noto Sans"',
          '"Noto Sans Tamil"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Telugu"',
          '"Noto Sans Malayalam"',
          '"Noto Sans Kannada"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      keyframes: {
        'sos-pulse': {
          '0%, 100%': {
            boxShadow: '0 0 0 0 rgba(220, 38, 38, 0.45)',
          },
          '50%': {
            boxShadow: '0 0 0 14px rgba(220, 38, 38, 0)',
          },
        },
      },
      animation: {
        'sos-pulse': 'sos-pulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
