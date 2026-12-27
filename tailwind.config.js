/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F4ECD8',
          aged: '#EAE2CE',
          deep: '#DFD2B5',
          kraft: '#C9A978',
          kraftDark: '#9D7B4A',
        },
        chalkboard: {
          DEFAULT: '#1E3329',
          dark: '#14241C',
          wood: '#5A3A22',
          woodLight: '#7A5233',
          chalk: '#F5F2E9',
        },
        stamp: {
          red: '#B92B27',
          redDark: '#8F1E1B',
        },
        ink: {
          DEFAULT: '#1B365D',
          black: '#26211B',
          muted: '#5C5243',
        },
        karst: {
          green: '#3A6B4C',
          jade: '#558767',
          ochre: '#A66B38',
          river: '#4A7C8C',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Songti SC"', '"SimSun"', '"STSong"', 'Georgia', 'serif'],
        kaiti: ['"KaiTi"', '"STKaiti"', '"FangSong"', '"Noto Serif SC"', 'serif'],
        mono: ['"JetBrains Mono"', '"Consolas"', '"Courier New"', 'monospace'],
      },
      boxShadow: {
        ledger: '0 8px 28px rgba(38, 33, 27, 0.28), inset 0 0 0 1px rgba(139, 115, 85, 0.35)',
        folder: '0 10px 24px rgba(38, 33, 27, 0.38)',
        stamp: 'inset 0 0 0 2px rgba(185, 43, 39, 0.75)',
      },
    },
  },
  plugins: [],
};
