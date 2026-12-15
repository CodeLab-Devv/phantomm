import type { Config } from 'tailwindcss';

// Stessa configurazione della versione HTML.
const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        display: ['var(--font-chakra)', 'sans-serif'],
      },
      colors: {
        obsidian: '#09090B',
        charcoal: '#121215',
        graphite: '#1C1C21',
        steel: '#27272A',
        silver: '#A1A1AA',
        platinum: '#E4E4E7',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'grid-move': 'gridMove 20s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        gridMove: {
          '0%': { backgroundPosition: '0px 0px' },
          '100%': { backgroundPosition: '60px 60px' },
        },
      },
    },
  },
};

export default config;
