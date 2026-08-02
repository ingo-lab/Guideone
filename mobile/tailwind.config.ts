import type { Config } from 'tailwindcss';

/**
 * DS01 — NativeWind v4 @theme token system.
 *
 * Token CSS variables are declared in tokens.css via @theme directive.
 * Here we expose them as Tailwind utility classes (bg-primary, text-text-primary, etc.)
 * using the CSS variable reference syntax.
 *
 * IMPORTANT: The `rgb(from var(...) r g b / <alpha-value>)` relative-color syntax
 * is not yet universally supported in all RN environments. We use a direct
 * var() reference for opacity-safe classes and rely on NativeWind's own var()
 * resolution at build time.
 */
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
        // ----------------------------------------------------------------
        // Light theme default (Toss-aligned tokens, AA contrast on Korean text).
        // Dark variants live under `bg-d-*` / `fg-d-*` for Phase 2 toggle.
        // ----------------------------------------------------------------
        bg: {
          primary: '#FFFFFF',
          secondary: '#F2F4F6',   // section / card on white
          tertiary: '#E5E8EB',    // borders, dividers
          elevated: '#FFFFFF',    // modal / sheet
          // Dark variants (kept for future dark mode toggle)
          d: {
            primary: '#0B0F19',
            secondary: '#151B28',
            tertiary: '#1F2735',
            elevated: '#252E3F',
          },
        },
        fg: {
          primary: '#191F28',     // near-black, slight blue tint
          secondary: '#4E5968',   // body secondary
          tertiary: '#8B95A1',    // meta, hints
          inverse: '#FFFFFF',
          d: {
            primary: '#F4F6FA',
            secondary: '#B8C0CE',
            tertiary: '#7A8497',
            inverse: '#0B0F19',
          },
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
        // Bright "vital" emerald — used as Hero accent (stats card, primary CTA,
        // active badges). Distinct hue from rec.classI so Class I 권고 색이 임상 의미
        // 와 충돌하지 않음.
        accent: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        // ----------------------------------------------------------------
        // DESIGN V2 토큰 (D1 라운드) — docs/DESIGN_V2.md
        //
        // ⚠️ 위의 bg/fg/accent 키는 건드리지 않는다. V2 는 **추가만** 하고
        // 화면은 D2~D5 라운드에서 하나씩 옮긴다. 지금 이 토큰을 쓰는 화면은
        // 0 개이므로 회귀 위험도 0.
        //
        // 왜 accent 를 새로 만드나: 기존 accent-500(#10B981 에메랄드)이
        // rec.classI(#16A34A)·ins.covered(#22C55E)와 색상환에서 20도 이내라
        // "버튼의 초록"과 "Class I 의 초록"이 구분되지 않는다. 게다가 흰 배경
        // 대비 2.9:1 이라 텍스트에 쓸 수 없다. v2accent.500 은 10.4:1.
        // ----------------------------------------------------------------
        surface: {
          page: '#F7F8FA',      // 기본 테마 지면 (기존 #F2F4F6 계열 승계)
          bright: '#FFFFFF',    // 밝게 테마 지면
          raised: '#FFFFFF',    // 카드
          sunken: '#EDEFF3',    // 섹션 구분·입력 필드
          line: '#E3E6EC',
          lineSoft: '#F0F2F5',
          d: {
            page: '#101319',
            raised: '#1A1E27',
            sunken: '#0B0E13',
            line: '#282E3A',
            lineSoft: '#20252F',
          },
        },
        ink: {
          1: '#17191F',         // 제목·본문
          2: '#545C6B',         // 부가 설명
          3: '#8A919E',         // 메타·힌트 (본문 사용 금지)
          d: { 1: '#EEF0F4', 2: '#AFB6C2', 3: '#79808C' },
        },
        v2accent: {
          50: '#EFF2F9',
          300: '#8496C6',
          500: '#2B3A67',       // 기본 CTA·링크·활성 탭
          600: '#222E52',       // hover / pressed (밝은 테마)
          700: '#1A2440',
          on: '#FFFFFF',        // solid accent 표면 위 텍스트
          // 야간에선 500 이 가라앉으므로 밝은 값을 기본으로 승격하고,
          // 그 위 텍스트는 흰색이 아니라 지면색이어야 대비가 산다.
          d: { 500: '#8496C6', 600: '#9AAAD6', on: '#101319' },
        },
        // 분류(카테고리) 레인 — 5탭 IA 와 일대일 대응 (docs/IA_AND_FLOW_V3.md §1).
        // 비타협 규칙: 분류색에 초록·빨강·앰버·라임을 쓰지 않는다. 그 색군은
        // 아래 rec/ins(임상 신호) 전용 예약이라, 이 규칙만 지키면 분류를 색으로
        // 표현해도 임상 신호와 구조적으로 충돌할 수 없다.
        category: {
          duty: '#3B4E8C',
          dutyBg: '#EEF1F9',
          ward: '#5A6472',
          wardBg: '#EFF1F4',
          ref: '#0F7575',       // 기존 brand teal 승계
          refBg: '#E7F2F2',
          calc: '#5B4B9E',
          calcBg: '#F0EDF9',
          learn: '#1D6FA8',
          learnBg: '#E9F2F9',
        },
        rec: {
          classI: '#16A34A',     // 살짝 깊은 그린 — accent 와 분리
          classIIa: '#84CC16',
          classIIb: '#F59E0B',
          classIII: '#DC2626',
          levelA: '#2563EB',
          levelB: '#7C3AED',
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
        // Semantic danger / warning SCALES (DS01). DEFAULT preserves the flat
        // bg-danger / text-warning usages; shades 50–900 replace raw Tailwind
        // red-*/amber-* in clinical warning/caution callouts. Hex values mirror
        // Tailwind red/amber so the migration is visually identical.
        warning: {
          DEFAULT: '#F59E0B',
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        danger: {
          DEFAULT: '#EF4444',
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D',
        },
        info: '#3B82F6',

        // ----------------------------------------------------------------
        // DS01 — @theme CSS variable tokens (NativeWind v4)
        // These map to --color-* vars defined in tokens.css.
        // Usage: bg-token-primary, text-token-text-primary, etc.
        // ----------------------------------------------------------------
        token: {
          primary: 'var(--color-primary)',
          surface: 'var(--color-surface)',
          'surface-elevated': 'var(--color-surface-elevated)',
          border: 'var(--color-border)',
          'text-primary': 'var(--color-text-primary)',
          'text-secondary': 'var(--color-text-secondary)',
          'text-disabled': 'var(--color-text-disabled)',
          success: 'var(--color-success)',
          warning: 'var(--color-warning)',
          danger: 'var(--color-danger)',
          'urgency-stat': 'var(--color-urgency-stat)',
          'urgency-urgent': 'var(--color-urgency-urgent)',
          'urgency-callback': 'var(--color-urgency-callback)',
          'urgency-fyi': 'var(--color-urgency-fyi)',
        },
      },
      fontFamily: {
        // DS01 — GuideOne Design System font stack (per colors_and_type.css).
        //
        // display: Latin headings via Plus Jakarta Sans; Korean glyphs fall through
        //   to PretendardVariable which covers weight axis 45–920.
        // sans: UI body text via Inter; same Pretendard Korean fallback.
        // mono: Scores / doses / tabular numerics via IBM Plex Mono.
        //
        // Usage:
        //   className="font-display"  → headings (h1–h4)
        //   className="font-sans"     → body, labels, captions (default)
        //   className="font-mono"     → numeric values, scores, doses
        //
        // On native, RN matches the font by the exact postscript name loaded in
        // useFonts(). The fallback chain is resolved by the OS font registry.
        display: [
          'PlusJakartaSans-Bold',
          'PretendardVariable',
          'Pretendard',
          'Apple SD Gothic Neo',
          'system-ui',
          'sans-serif',
        ],
        sans: [
          'Inter-Regular',
          'PretendardVariable',
          'Pretendard',
          'Apple SD Gothic Neo',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          'IBMPlexMono-Regular',
          'SF Mono',
          'Menlo',
          'monospace',
        ],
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
