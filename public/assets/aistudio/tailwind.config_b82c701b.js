/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Light Canvas Foundation
        cream: {
          50: '#FDFCF9',
          100: '#F8F3EE', // Primary warm ivory canvas
          200: '#F1E9DF',
          300: '#E6DCCE',
        },
        // Strict Text & Accent Palette
        plum: {
          charcoal: '#342D36', // Primary headings
          deep: '#251F27',
          muted: '#4C434E',
        },
        grey: {
          purple: '#817786', // Descriptions / body copy
        },
        mauve: {
          DEFAULT: '#A77D98', // Subtle accents
          light: '#C59EB7',
          dark: '#855E77',
        },
        // Studio Pastel Palette
        pastel: {
          blush: '#F472B6',
          lavender: '#C084FC',
          butter: '#FDE047',
          mint: '#6EE7B7',
          peach: '#FDBA74',
        },
      },
      fontFamily: {
        serif: ['Italiana', 'Cinzel', 'Georgia', 'serif'],
        display: ['Cinzel', 'Italiana', 'serif'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.04em',
        widest: '.2em',
        ultra: '.3em',
      },
      aspectRatio: {
        'portrait': '4/5',
        'film': '16/9',
        'classic': '3/2',
      },
      animation: {
        'float-gentle': 'floatGentle 6s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 4s ease-in-out infinite',
      },
      keyframes: {
        floatGentle: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '0.8' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}