/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
      colors: {
        compass: {
          lightBg: '#F8FAFC',
          lightCard: '#FFFFFF',
          lightBorder: '#E2E8F0',
          darkBg: '#0B1120',
          darkCard: '#111827',
          darkBorder: '#1F2937',
          emerald: '#059669',
          slate: '#334155',
          indigo: '#4F46E5',
        },
        nv: {
          green: '#76B900',
          greenHover: '#86D100',
          greenActive: '#659E00',
          greenBright: '#8CE000',
          rail: '#111111',
          hud: '#141414',
          recessed: '#181818',
          canvas: '#1A1A1A',
          surface: '#242424',
          elevated: '#2E2E2E',
          border: '#333333',
          borderStrong: '#3C3C3C',
        },
      },
    },
  },
  plugins: [],
};
