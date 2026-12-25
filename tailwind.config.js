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
        luno: {
          navy: '#12326B',
          navyDark: '#0D234C',
          blue: '#1D63DC',
          blueHover: '#1552BD',
          sky: '#EBF2FF',
          canvas: '#F4F6F9',
          darkBg: '#0A1224',
          darkCard: '#111C33',
          darkRecessed: '#0D1629',
          darkBorder: '#1E2F4D',
          halal: '#059669',
          halalLight: '#10B981',
        },
        compass: {
          lightBg: '#F4F6F9',
          lightCard: '#FFFFFF',
          lightBorder: '#E2E8F0',
          darkBg: '#0A1224',
          darkCard: '#111C33',
          darkBorder: '#1E2F4D',
          emerald: '#059669',
          slate: '#334155',
          indigo: '#1D63DC',
        },
      },
    },
  },
  plugins: [],
};
