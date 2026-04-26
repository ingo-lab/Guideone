import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0B0F19',
          secondary: '#151B28',
          tertiary: '#1F2735',
          elevated: '#252E3F',
        },
        fg: {
          primary: '#F4F6FA',
          secondary: '#B8C0CE',
          tertiary: '#7A8497',
          inverse: '#0B0F19',
        },
        brand: {
          50: '#E6F4F4',
          100: '#BFE3E3',
          200: '#80C7C7',
          300: '#40AAAA',
          400: '#1F8F8F',
          500: '#0F7575',
          600: '#0B5C5C',
          700: '#084848',
          800: '#053535',
          900: '#022222',
        },
        rec: {
          classI: '#22C55E',
          classIIa: '#A3E635',
          classIIb: '#F59E0B',
          classIII: '#EF4444',
          levelA: '#3B82F6',
          levelB: '#8B5CF6',
          levelC: '#A78BFA',
        },
        ins: {
          covered: '#22C55E',
          selective: '#F59E0B',
          nonCovered: '#94A3B8',
          full100: '#3B82F6',
          deprecated: '#EF4444',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        info: '#3B82F6',
      },
      fontFamily: {
        sans: ['Pretendard', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        '2xs': ['11px', { lineHeight: '14px' }],
        xs: ['12px', { lineHeight: '16px' }],
        sm: ['14px', { lineHeight: '20px' }],
        base: ['16px', { lineHeight: '24px' }],
        lg: ['18px', { lineHeight: '26px' }],
        xl: ['20px', { lineHeight: '28px' }],
        '2xl': ['24px', { lineHeight: '32px' }],
        '3xl': ['30px', { lineHeight: '38px' }],
        '4xl': ['36px', { lineHeight: '44px' }],
      },
      borderRadius: {
        none: '0',
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '18px',
        full: '9999px',
      },
      spacing: {
        '4.5': '18px',
      },
    },
  },
  plugins: [],
};

export default config;
