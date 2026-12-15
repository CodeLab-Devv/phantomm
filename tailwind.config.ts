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
        'status-pulse': 'statusPulse 2.6s ease-out infinite',
        'voice-bar': 'voiceBar 1.1s ease-in-out infinite',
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
        voiceBar: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
        statusPulse: {
          '0%': { transform: 'scale(1)', opacity: '0.8' },
          '70%, 100%': { transform: 'scale(2.2)', opacity: '0' },
        },
      },
    },
  },
};

export default config;
