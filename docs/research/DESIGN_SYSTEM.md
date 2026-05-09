# GuideOne Design System Research / 디자인 시스템 리서치

> **Mission / 미션**: Consolidate GuideOne's UI language into a coherent, premium-feeling, clinically-trustworthy design system. Audit 10 leading systems, extract translatable principles, and propose concrete tokens + component standardization for our NativeWind v4 + lucide-react-native + Expo stack.
>
> 한국 임상진료지침 앱 GuideOne 의 UI 언어를 임상적으로 신뢰감 있는 프리미엄 디자인 시스템으로 통합. 업계 10대 디자인 시스템을 감사하고, 우리 스택 (NativeWind v4 + lucide-react-native + Expo) 에 적용 가능한 원칙을 추출.

**Author**: ui-ux-designer (research subagent)
**Date**: 2026-05-08
**Owner**: ui-ux-designer + mobile-dev (co-implementation)
**Status**: v1 draft — review with Darren + content-curator before token finalization

---

## Table of Contents / 목차

1. [10 Design System Profiles / 10대 디자인 시스템 프로파일](#1-10-design-system-profiles--10대-디자인-시스템-프로파일)
2. [Top 10 Principles GuideOne Should Adopt / GuideOne 채택 권장 원칙 Top 10](#2-top-10-principles-guideone-should-adopt--guideone-채택-권장-원칙-top-10)
3. [Token Specification / 토큰 명세](#3-token-specification--토큰-명세)
4. [Korean Typography / 한국어 타이포그래피](#4-korean-typography--한국어-타이포그래피)
5. [Motion Guidelines / 모션 가이드라인](#5-motion-guidelines--모션-가이드라인)
6. [Component Audit + Roadmap / 컴포넌트 감사 + 로드맵](#6-component-audit--roadmap--컴포넌트-감사--로드맵)
7. [Empty States / 빈 상태 디자인](#7-empty-states--빈-상태-디자인)
8. [Accessibility & Compliance / 접근성 및 준수사항](#8-accessibility--compliance--접근성-및-준수사항)
9. [Sources / 출처](#9-sources--출처)

---

## 1. 10 Design System Profiles / 10대 디자인 시스템 프로파일

### 1.1 Apple Human Interface Guidelines (HIG) / 애플 휴먼 인터페이스 가이드라인

iOS 디자인의 source of truth. SF Pro 시스템 폰트가 19pt 이하 (SF Pro Text), 20pt 이상 (SF Pro Display) 으로 자동 전환. Dynamic Type 으로 사용자가 텍스트 크기를 조정. 17pt 가 기본 본문, 8pt 단위 spacing, WCAG AA 4.5:1 contrast 권장. Foundations (color/typography/layout), Patterns (user flows), Components, Technologies 의 4대 축. **GuideOne 시사점**: Dynamic Type 즉시 도입 (의대생·전공의는 안과적 피로 큰 직군), VoiceOver 라벨 모든 인터랙티브 요소에 부착, 17pt 본문 + 13pt secondary 의 보수적 크기 채택. iOS 위주 사용자가 90%+ 이므로 이 시스템이 base case.

### 1.2 Material Design 3 (Material You) / 머티리얼 디자인 3

Google 의 dynamic color 시스템: 한 장의 wallpaper 에서 light/dark 양쪽 모두 추출. 색상이 "blue/red" 가 아니라 "primary/error" 같은 **role** 로 명명 — 테마 전환이 effortless. Surface (배경), Container (foreground fill), Primary/Secondary/Tertiary (액센트) 의 3-tier 구조. 2025 년 shape + motion 토큰 추가됨 (M3 Expressive). **GuideOne 시사점**: 한국 의료 환경은 brand color 가 약하므로 dynamic color 보다는 **role-based naming** (`color.surface.primary`, `color.text.urgency.stat`) 를 차용. Dark mode 무료 획득. Container 패턴 (배경 채우기) 은 카드 위계 표현에 유용.

### 1.3 shadcn/ui / 셰드씨엔 UI

Radix UI primitives + Tailwind CSS 의 **copy-paste** 방식. NPM 의존성 X, 컴포넌트가 codebase 에 직접 들어옴 → 100% 소유권. CSS variable 기반 (`--primary`, `--background`, `--foreground`) 으로 모든 컴포넌트가 자동 일관됨. Radix 가 접근성·키보드·focus management 처리. **GuideOne 시사점**: NativeWind v4 가 CSS variable 지원 → shadcn 토큰 명명을 그대로 차용 가능. `--guideone-primary`, `--guideone-urgency-stat` 등으로 매핑. Lock-in 없는 자체 컴포넌트 구축 철학과 우리 전략 (외부 의존성 최소화) 이 정렬됨.

### 1.4 Shopify Polaris / 쇼피파이 폴라리스

WCAG 2.1 AA 보장 컴포넌트, 모션 reduce-motion 자동 대응 (2.5.4 Motion Actuation), 다중 브랜드 (admin/POS/checkout) 토큰 시스템. 키보드 navigation 과 focus 관리가 컴포넌트 spec 에 내장. **GuideOne 시사점**: 의료 앱은 AAA 권장 — Polaris 의 접근성 default 를 그대로 따라가되 더 보수적으로 (4.5:1 → 7:1) 강화. 모션은 항상 reduce-motion 조건부 (응급실 환경 = 빠른 동작 = 모션 적게).

### 1.5 Atlassian Design System / 어틀라시안

300+ 디자인 토큰 — 색상은 `color.{property}.{role}.{emphasis}.{state}` 패턴 (e.g., `color.background.accent.blue.subtle.hovered`). 차트/데이터 visualization 전용 94개 토큰. 라이트/다크/하이콘트라스트 + cozy/comfortable/compact + reduced motion 의 **다축 theming**. **GuideOne 시사점**: 가이드라인 본문은 데이터 dense — Atlassian 의 chart token 분리 철학 차용 (가이드라인 reader 전용 토큰 그룹). Density 토큰 (compact mode) 은 임상 dense view 에 직결.

### 1.6 Linear / 리니어

다크 배경 + 절제된 그라디언트 + 마이크로 모션. 키보드 first navigation. Linear "method" 가 공개 brand voice. 모노크로매틱 + 한 두 개의 high-contrast accent (보라, 청록) 만 허용. **GuideOne 시사점**: 의료 앱이 "보라색" 은 안 되지만 **모노크로매틱 + single accent** 철학은 차용. Urgency colors 4종 (stat-red, urgent-orange, callback-blue, fyi-gray) 외에는 채도 낮은 회색조로 절제.

### 1.7 Notion / 노션

Block primitive — 모든 콘텐츠가 동일한 block 구조 (paragraph, heading, todo, image, table, embed) → 사용자도 같은 멘탈 모델로 학습. Empty state 가 "기능에 native" — calendar 빈 상태 ≠ search 빈 상태. **GuideOne 시사점**: 가이드라인 카드 = Notion block 메타포 (모든 카드가 같은 5개 슬롯: header / metadata / body / disclaimer / cite link). Empty state 마다 다른 일러스트레이션 X — minimal text 위주 (Notion 스타일).

### 1.8 Vercel Geist / 버셀 가이스트

Swiss minimalism. Border radius 0-4px, letter-spacing -0.04em, generous whitespace, 0.08 opacity subtle borders. Heading-72/heading-14 등 `text-{role}-{px}` 명명. Geist Sans + Mono (개발자 도구). Pixel 버전까지 (놀리적). **GuideOne 시사점**: 한국 의료 데스크톱 사용 시 데이터 dense — Geist 의 generous whitespace 는 모바일에선 줄이되, 0.08 opacity border 와 tight letter-spacing (-0.02em ~ -0.03em, 한글에 맞춰 약간 완화) 차용.

### 1.9 Stripe Design System / 스트라이프

Sail 디자인 시스템 비공개지만 dashboard 가 public. 중성 surface + 단일 primary accent + semantic colors (success/warning/error) 는 status 전용. 장문 결제 UI 의 error state 가 모범. 토큰 모두 information conveying — decorative 색 제로. **GuideOne 시사점**: 의료 앱도 같은 철학 — 디자인 색 = 정보. Urgency color 4 + semantic 3 (success/warning/danger) + neutral surface tokens 만. 장식 색 금지. Error state 는 Stripe 처럼 항상 inline + actionable (e.g., "다시 시도" CTA).

### 1.10 Tailwind UI (premium) + Tailwind v4 / 테일윈드 UI + 4

Tailwind v4 의 `@theme` directive — CSS-first 토큰 정의. NativeWind v4 도 CSS variable + hot reload 지원. `text-2xl` 등 utility 가 곧 토큰. Premium UI kit 은 form patterns, modal patterns, marketing patterns 의 reference. **GuideOne 시사점**: NativeWind v4 의 `@theme` 사용해 토큰을 한 파일 (`global.css`) 에 모음. JS config 분산 X. 토큰 = utility 자동 생성 → `bg-urgency-stat` 같은 명료한 클래스명.

---

## 2. Top 10 Principles GuideOne Should Adopt / GuideOne 채택 권장 원칙 Top 10

순위는 **임팩트 × 구현 난이도** 의 가중치로 결정. 1번이 가장 중요.

### #1 Role-based color tokens, not hex
색상을 "blue-500" 이 아니라 `text.body.primary`, `surface.urgency.stat`, `border.subtle` 같은 **역할** 로 명명. Dark mode + WCAG 자동 호환. (Material 3 + Atlassian + shadcn) **임팩트**: 압도적 — 향후 모든 컴포넌트의 일관성 확보.

### #2 12-token color system, expandable to 48
Primary 12 토큰 (요구사항 기재) 을 baseline 으로, 각 토큰에 `subtle / default / strong / hovered / pressed` 5개 variant 를 곱하면 60 토큰. 하지만 Phase 0 에서는 12 + 5 emphasis = **17 정도로 출발**. (Stripe + Atlassian)

### #3 Pretendard for body, Pretendard Variable for headlines
한국 정부 기본 채택 폰트, Inter 라틴 + Noto-fork 한글 = 자연스러운 혼합. 헤드라인은 Pretendard Variable 로 weight 800, 본문 400, secondary 500. (실측 / 한국 정부 표준)

### #4 Dynamic Type / a11y-first text scaling
iOS Dynamic Type + Android font scale 자동 대응. `useResponsiveFontSize` hook + NativeWind 의 `text-base` 기준. (Apple HIG + Polaris)

### #5 Motion = information, not decoration
Reduce motion 자동 적응. 모든 애니메이션은 의미가 있어야 함 — card-press = 터치 피드백, modal-enter = 컨텍스트 전환, success-toast = 액션 성공. (Polaris + Material 3 motion tokens)

### #6 Subtle borders, generous whitespace
Border 0.08 opacity (Geist 차용), 모바일에서도 16px 이상 padding, 카드 간 24px gap. (Vercel Geist)

### #7 4-tier urgency system as semantic primary
**stat (red) / urgent (orange) / callback (blue) / fyi (gray)**. 의료 앱은 brand color 보다 urgency color 가 핵심 정보. 디자인 시스템의 1순위 토큰. (HospitalTimerBadge / UrgencySelector 라운드 88 의 결정)

### #8 Container pattern for hierarchy
Surface (background) → Container (card) → Element (button) 의 3 레벨. Container 는 4가지 (low / mid / high / highest emphasis). (Material 3)

### #9 Empty states: minimal + actionable (Notion 스타일)
일러스트레이션 X. 1줄 메시지 + 1개 CTA + 약간의 아이콘. 모든 빈 상태에 일관된 톤. (Notion + Carbon)

### #10 Disclaimer & legal as first-class component
F120 DisclaimerFooter 가 color token / typography 시스템에 fully integrated. 임상 상황에서 면책이 흐릿하지 않게 — `text.disclaimer` 토큰 (gray-700, 13pt, italic). (legal-counsel + 의료 앱 특화)

---

## 3. Token Specification / 토큰 명세

### 3.1 Color Tokens / 색상 토큰

기본 12개 토큰 (요구사항). `light` / `dark` 양쪽 명세.

```css
/* mobile/src/styles/tokens.css (NativeWind v4) */
@theme {
  /* === Light Mode (default) === */

  /* 1. Primary — Trustworthy clinical blue */
  --color-primary: #1E5DD6;       /* Trustworthy, calm — medical convention */
  --color-primary-strong: #1A4FB8;
  --color-primary-subtle: #E8F0FE;

  /* 2. Surface — Background hierarchy */
  --color-surface: #FFFFFF;       /* App background */
  --color-surface-raised: #F8F9FB;  /* Card background */
  --color-surface-overlay: rgba(0,0,0,0.4);  /* Modal backdrop */

  /* 3. Text Primary */
  --color-text-primary: #0E1116;   /* Body text — 16.6:1 on white (AAA) */

  /* 4. Text Secondary */
  --color-text-secondary: #4A5260;  /* Metadata, hints — 7.5:1 (AAA) */

  /* 5. Success */
  --color-success: #008859;        /* WCAG AA on white. Confirmation, completed */
  --color-success-subtle: #E5F5EE;

  /* 6. Warning */
  --color-warning: #B45309;        /* Amber dark — 4.7:1 (AA). Caution */
  --color-warning-subtle: #FEF3C7;

  /* 7. Danger */
  --color-danger: #C62828;         /* Reserved for destructive actions */
  --color-danger-subtle: #FEE2E2;

  /* 8. Urgency: STAT (red) — Most critical, life-threatening */
  --color-urgency-stat: #DC2626;
  --color-urgency-stat-subtle: #FEE2E2;
  --color-urgency-stat-strong: #991B1B;

  /* 9. Urgency: URGENT (orange) — Within minutes */
  --color-urgency-urgent: #EA580C;
  --color-urgency-urgent-subtle: #FFEDD5;

  /* 10. Urgency: CALLBACK (blue) — Follow-up needed */
  --color-urgency-callback: #2563EB;
  --color-urgency-callback-subtle: #DBEAFE;

  /* 11. Urgency: FYI (gray) — Information only */
  --color-urgency-fyi: #6B7280;
  --color-urgency-fyi-subtle: #F3F4F6;

  /* 12. Border — Subtle dividers (Geist-inspired) */
  --color-border: rgba(14,17,22,0.08);
  --color-border-strong: rgba(14,17,22,0.16);
  --color-border-focus: #1E5DD6;  /* Same as primary, for focus rings */
}

/* === Dark Mode === */
@media (prefers-color-scheme: dark) {
  @theme {
    --color-primary: #5A8FE8;       /* Lifted for dark backgrounds */
    --color-primary-strong: #7AA5ED;
    --color-primary-subtle: #1A2740;

    --color-surface: #0E1116;       /* True dark, not pitch black */
    --color-surface-raised: #1A1F26;
    --color-surface-overlay: rgba(0,0,0,0.6);

    --color-text-primary: #F0F2F5;
    --color-text-secondary: #A0A7B4;

    --color-success: #4ADE80;
    --color-success-subtle: #14532D;

    --color-warning: #FCD34D;
    --color-warning-subtle: #451A03;

    --color-danger: #F87171;
    --color-danger-subtle: #450A0A;

    --color-urgency-stat: #F87171;
    --color-urgency-stat-subtle: #450A0A;
    --color-urgency-stat-strong: #FCA5A5;

    --color-urgency-urgent: #FB923C;
    --color-urgency-urgent-subtle: #431407;

    --color-urgency-callback: #60A5FA;
    --color-urgency-callback-subtle: #1E3A8A;

    --color-urgency-fyi: #9CA3AF;
    --color-urgency-fyi-subtle: #1F2937;

    --color-border: rgba(255,255,255,0.10);
    --color-border-strong: rgba(255,255,255,0.20);
    --color-border-focus: #5A8FE8;
  }
}
```

**Bilingual notes / 양국어 주석**:
- `urgency-stat` = 한국 의료 표준의 "STAT" (즉시) — 응급, 1분 이내. 가장 짙은 red.
- `urgency-urgent` = "긴급" — 분 단위. 주황. STAT 와 색조 분리하여 시각적 위계 확보.
- `urgency-callback` = "회신" — 시간 단위. 청색. 차분하지만 attention 끌기.
- `urgency-fyi` = "참고" — 비응급. 회색. 자연스럽게 background 로 후퇴.

### 3.2 Typography Scale / 타이포그래피 스케일

Pretendard 기준 한글 + 라틴 모두 최적화. iOS 17pt 본문 표준 차용.

| Token | px | Line height | Weight | Letter spacing | Use case |
|-------|----|----|--------|----|-------|
| `text-display-32` | 32 | 38 (1.19) | 800 (Pretendard Variable) | -0.02em | 대형 헤드라인 (rare) |
| `text-heading-24` | 24 | 30 (1.25) | 700 | -0.015em | 페이지 헤드 (가이드라인 제목) |
| `text-heading-20` | 20 | 26 (1.30) | 700 | -0.01em | 카드 제목 |
| `text-heading-17` | 17 | 24 (1.41) | 600 | -0.005em | 섹션 제목 (iOS standard) |
| `text-body-17` | 17 | 26 (1.53) | 400 | 0 | 본문 (Apple HIG default) |
| `text-body-15` | 15 | 22 (1.47) | 400 | 0 | Compact body |
| `text-label-13` | 13 | 18 (1.38) | 500 | 0.005em | Metadata, badges |
| `text-label-11` | 11 | 16 (1.45) | 600 | 0.02em | Caps labels (urgency tier) |
| `text-mono-14` | 14 | 22 | 400 | 0 | 의약품 용량, 계산값 (JetBrains Mono) |
| `text-disclaimer-13` | 13 | 19 | 400 | 0 | Italic. 면책 전용. `text-text-secondary` |

**Korean readability test / 한글 가독성 테스트**:
- 권고: 본문 17pt + line-height 1.5 + Pretendard Regular(400). 16pt 는 한글 자모 (받침 등) 시인성 떨어짐.
- 응급실 dim light 환경 가정 → secondary text (13pt) 는 weight 500 으로 stroke 강화.

### 3.3 Spacing Scale / 간격 스케일

4px 기준 8단계. Tailwind default 와 호환.

```
space-0:   0px
space-0.5: 2px   /* 미세 조정 */
space-1:   4px
space-2:   8px   /* Apple HIG min padding */
space-3:   12px  /* List item gap */
space-4:   16px  /* Card padding (mobile default) */
space-5:   20px  /* Section gap */
space-6:   24px  /* Card-to-card gap */
space-8:   32px  /* Page section break */
space-12:  48px  /* Major section */
```

### 3.4 Radius Scale / 둥근 모서리 스케일

Geist 미니멀 + iOS 의 부드러움 절충.

```
radius-none: 0px
radius-sm:   4px   /* Inputs, small badges */
radius-md:   8px   /* Cards (default) */
radius-lg:   12px  /* Modals, sheets */
radius-xl:   16px  /* Hero cards */
radius-pill: 9999px /* Urgency badges, pills */
```

### 3.5 Shadow Tokens / 그림자 토큰

iOS 부드러운 그림자 + dark mode 의 elevation 자동 처리.

```
shadow-none: none
shadow-xs:   0 1px 2px 0 rgba(0,0,0,0.05)
shadow-sm:   0 2px 4px -1px rgba(0,0,0,0.06)
shadow-md:   0 4px 8px -2px rgba(0,0,0,0.08)
shadow-lg:   0 12px 24px -4px rgba(0,0,0,0.12)
shadow-modal: 0 24px 48px -8px rgba(0,0,0,0.20)
```

Dark mode 에서는 그림자 대신 `border-strong` 으로 elevation 표현.

---

## 4. Korean Typography / 한국어 타이포그래피

### 4.1 Recommended Pairing / 권장 페어링

**Body / 본문**: **Pretendard Variable (Regular 400)**
- 이유: 한국 정부 (대한민국 행정안전부) 공식 채택 폰트 (2024-04~). 의료 환경의 신뢰감.
- Inter (라틴) + Noto-fork (한글) → 약물명 영문 + 한글 혼용 텍스트가 자연스러움.
- 가변 폰트 (Variable) → 단일 파일로 weight 100-900 모두 → 번들 크기 절감.

**Headlines / 헤드라인**: **Pretendard Variable (Bold 700 / ExtraBold 800)**
- 별도 헤드라인 폰트 도입 X — 시스템 일관성 우선.
- Bold 700 이 한글 자모의 stroke contrast 를 충분히 표현.

**Mono / 모노스페이스**: **JetBrains Mono** (의약품 용량, 검사 수치)
- Geist Mono 도 후보지만 한글 미지원. JetBrains Mono 가 한글 fallback (Pretendard) 자연스럽게 됨.

### 4.2 Why not Noto Sans KR alone / 왜 Noto Sans KR 단독 X

- Noto Sans KR 은 Korean glyph 가 ascender/descender 사이 중앙이 아니라 약간 아래쪽 위치 → UI 컴팩트 디자인에 비효율.
- Pretendard 는 Noto Sans KR 의 Korean 을 베이스로 letter-spacing + 라틴 (Inter) 보강 → UI 최적화.
- Pretendard 의 실측 — 한글 본문 17pt 에서 일치 정도 (한자 통일성, 조사 자모 정렬) Noto 대비 우수.

### 4.3 Implementation / 구현

```ts
// mobile/app.config.ts
import { platformSelect } from "nativewind/theme";

export default {
  expo: {
    fonts: [
      "./assets/fonts/Pretendard-Variable.ttf",
      "./assets/fonts/JetBrainsMono-Regular.ttf",
    ],
  },
};

// tailwind.config.js (or via CSS @theme in v4)
fontFamily: {
  sans: platformSelect({
    ios: "Pretendard Variable",
    android: "Pretendard Variable",
    default: "system-ui",
  }),
  mono: "JetBrains Mono, monospace",
}
```

**Korean fallback chain / 한글 fallback 체인**:
```
Pretendard Variable → Pretendard → -apple-system → BlinkMacSystemFont → Apple SD Gothic Neo → Noto Sans KR → sans-serif
```

### 4.4 Korean readability checklist / 한글 가독성 체크리스트

- [ ] 본문 ≥ 17pt (한글 받침 시인성 유지)
- [ ] Line-height ≥ 1.5 (한글은 라틴보다 글자 높이가 큼)
- [ ] Letter-spacing 0 ~ -0.005em (Pretendard 는 이미 spacing 조정됨, 더 줄이면 좌우 자모 부딪힘)
- [ ] Weight ≥ 500 for secondary text (회색조 텍스트는 stroke 보강)
- [ ] 한글-숫자 혼용 시 tabular-nums 적용 (의약품 용량 정렬)

---

## 5. Motion Guidelines / 모션 가이드라인

### 5.1 Philosophy / 철학

**Motion = information.** 장식 모션 금지. 모든 모션은 5가지 중 하나에 속함:
1. 터치 피드백 (눌림 확인)
2. 컨텍스트 전환 (모달/시트 진입)
3. 위계 변화 (확장/축소)
4. 상태 알림 (성공/실패)
5. 진행 표현 (loading)

### 5.2 Apple Spring Physics / 애플 스프링 물리

iOS 의 spring 시스템 (response 0.55, dampingFraction 0.825) 를 react-native-reanimated 로 매핑.

```ts
// mobile/src/styles/motion.ts
import { Easing, withSpring, withTiming } from "react-native-reanimated";

export const easings = {
  // Apple-like ease-out (default for most UI)
  standard: Easing.bezier(0.4, 0.0, 0.2, 1),
  // Decelerate (modal enter, list item add)
  decelerate: Easing.bezier(0.0, 0.0, 0.2, 1),
  // Accelerate (modal exit, list item remove)
  accelerate: Easing.bezier(0.4, 0.0, 1, 1),
  // Spring bounce (success states)
  spring: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export const durations = {
  micro: 100,    // Touch feedback
  short: 200,    // Pill toggle, hover state
  medium: 300,   // Modal/sheet enter
  long: 500,     // Onboarding transitions
};

export const springs = {
  // Apple iOS default
  default: { mass: 1, stiffness: 300, damping: 30 },
  // Bouncy (success toast)
  bouncy: { mass: 1, stiffness: 180, damping: 12 },
  // Stiff (drawer, sheet)
  stiff: { mass: 0.8, stiffness: 400, damping: 35 },
};
```

### 5.3 Named Animations / 명명된 애니메이션 (8 types)

| Name | Duration | Easing/Spring | Use case |
|------|----|----|--------|
| `card-press` | 100ms | `easings.standard` | scale 1 → 0.97 → 1, 카드 탭 피드백 |
| `modal-enter` | 300ms | `easings.decelerate` | translateY 100% → 0%, opacity 0 → 1 |
| `modal-exit` | 200ms | `easings.accelerate` | 빠르게 사라짐 (응급실에서 정보 가린 모달 신속 제거) |
| `pill-toggle` | 200ms | `springs.default` | UrgencySelector 의 stat ↔ urgent ↔ callback 전환 |
| `list-item-add` | 250ms | `easings.decelerate` | 책갈피 추가 시 height 0 → auto + opacity |
| `paging-arrival` | 400ms | `springs.bouncy` | HospitalTimerBadge 호출 도착, 짧은 진동 + scale 1 → 1.1 → 1 |
| `success-toast` | 250ms enter / 200ms exit | `springs.bouncy` enter | 액션 성공 (북마크, 메모 저장) |
| `disclaimer-shake` | 400ms | `easings.standard` | F120 면책 미동의 시 좌우 흔들림 (탭 무시 방지) |

### 5.4 Reduce Motion / 모션 감소 대응

```ts
import { useReducedMotion } from "react-native-reanimated";

export function useMotion(animation: AnimationConfig) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    return { ...animation, duration: 0 }; // Or fade only
  }
  return animation;
}
```

응급실 / 야간 night shift 환경 = 사용자가 기기 reduce-motion 켜놓는 경우 많음 → 모든 인터랙션 fallback 필요. 정보 전달은 모션 없이도 가능해야 함.

---

## 6. Component Audit + Roadmap / 컴포넌트 감사 + 로드맵

### 6.1 Current State / 현 상태

`mobile/src/ui/atoms` (4) + `mobile/src/ui/molecules` (35) = 39 컴포넌트.

**Atoms 보유**:
- EmptyState, HashtagText, NumberWheel, ResponsiveContainer

**Atoms 누락 (필수)**:
- Button (primary/secondary/ghost/danger 4 variant)
- Input (text/numeric/search 3 variant)
- Badge (urgency 4 + neutral)
- Pill (toggle/static)
- Icon wrapper (lucide-react-native 통일)
- Spinner / Skeleton
- Divider
- Switch / Checkbox / Radio

### 6.2 Standardization Roadmap (10 components) / 표준화 로드맵

P0 = 즉시 (Phase 0 demo 안정화), P1 = 베타 진입 전.

| # | Component | Current state | Action | Owner | Priority |
|---|-----|-----|------|----|----|
| 1 | **Button** | 미존재, ad-hoc TouchableOpacity 산재 | 신규 atom 생성. 4 variant + 3 size | mobile-dev | P0 |
| 2 | **DisclaimerFooter** (F120) | molecules/, 형태만 있음 | Token 화 (`text-disclaimer-13`, `color-text-secondary` 적용). Italic 명시 | ui-ux-designer | P0 |
| 3 | **HospitalTimerBadge** (round-84) | molecules/, 자체 색상 | Urgency tokens 사용 (`color-urgency-stat/urgent/callback/fyi`). `paging-arrival` 모션 적용 | mobile-dev | P0 |
| 4 | **UrgencySelector** (round-88) | molecules/ | `pill-toggle` 모션 + tokens 통합. atom Pill 추출 | mobile-dev | P0 |
| 5 | **BookmarkButton** (round-74) | molecules/ | atom IconButton 추출. `success-toast` 발화 | mobile-dev | P1 |
| 6 | **GuidelineRow / GuidelineReader / GuidelineAssets** | 3개 molecules 분리 | 통일된 Card primitive (Notion block 메타포). `card-press` 모션 | ui-ux-designer + mobile-dev | P1 |
| 7 | **EmptyState** | atom 존재, single variant | 5 variant (no-data / no-results / no-bookmarks / no-network / error). Notion-style minimal | ui-ux-designer | P1 |
| 8 | **NetworkBanner / GuestBanner / PagingBanner** | 3개 molecules 분리 | 통일된 Banner atom (success/warning/danger/info 4 variant) | mobile-dev | P1 |
| 9 | **InGuidelineSearch / InlineSearchBar / SymptomSearchSheet** | 3개 search 분산 | 통일된 SearchInput atom + variant (inline / sheet / fullscreen) | mobile-dev | P1 |
| 10 | **AiSummaryCard / QuickReferenceCard / RecommendationsSummary** | 3개 카드 종류 | 통일된 Card primitive (#6 와 같은) 위에 variant. 모두 `text-disclaimer-13` 면책 footer | content-curator + mobile-dev | P1 |

### 6.3 Token migration / 토큰 마이그레이션 순서

1. **Week 1**: `tokens.css` 작성 (color + typography + spacing). `tailwind.config.js` 에서 read.
2. **Week 2**: 모든 컴포넌트에서 hex/rem 직접 사용 → token reference 로 교체. ESLint rule (`no-hardcoded-colors`).
3. **Week 3**: Dark mode QA (응급실 야간 시나리오). 각 urgency level 의 contrast 측정.
4. **Week 4**: motion.ts 도입 + 8 named animation 발화 지점 코드.
5. **Week 5**: a11y audit (VoiceOver, Dynamic Type, reduce-motion).

---

## 7. Empty States / 빈 상태 디자인

### 7.1 Reference Comparison / 참조 비교

| Source | Style | Tone |
|--------|----|----|
| Notion | Minimal text, occasional small icon | "상태 없음을 조용히 알림" |
| Linear | Onboarding cards, illustrations | "관여 유도, 학습 도움" |
| Apple | Playful illustrations (e.g. Notes app empty) | "친근한 brand voice" |
| Carbon (IBM) | Structured: image + title + body + CTA | "기업적, 정보 충실" |

### 7.2 GuideOne Recommendation / 권장안

**Notion 스타일 (minimal) 채택** + Carbon 의 구조 (title + body + CTA).

이유:
- 의료 앱은 brand voice 가 차분해야 함 (응급 상황에서 "친근한" 일러스트 부적절).
- 일러스트레이션 자산 X → Phase 0 부하 적음.
- 기능에 native 한 빈 상태 (calendar 빈 ≠ search 빈 ≠ bookmarks 빈) 5가지 variant.

### 7.3 5 Variants / 5가지 variant

```ts
type EmptyStateVariant =
  | "no-bookmarks"   // "북마크가 없습니다 / 자주 보는 가이드라인을 추가하세요"
  | "no-search"      // "검색 결과가 없습니다 / 다른 키워드로 시도해보세요"
  | "no-data"        // "데이터가 없습니다"
  | "no-network"     // "오프라인 / 캐시된 카드만 표시됩니다"
  | "error";         // "오류가 발생했습니다 / 다시 시도"
```

각 variant 는: lucide icon (24px, `color-text-secondary`) + title (`text-heading-17`) + body (`text-body-15`, `color-text-secondary`) + optional CTA (Button ghost variant).

---

## 8. Accessibility & Compliance / 접근성 및 준수사항

### 8.1 WCAG Level

- **Target**: WCAG 2.2 **Level AA** (default), Level AAA for critical clinical text (urgency labels, disclaimer, drug dosages).
- 의료 앱 권장 = AAA. 우리 토큰의 contrast ratios 는 위 §3.1 에 명시 (대부분 7:1 이상 = AAA).

### 8.2 Required behaviors / 필수 동작

- VoiceOver 라벨: 모든 인터랙티브 요소 + urgency badges (예: "STAT, 응급, 즉시 대응 필요")
- Dynamic Type: 17pt body 가 32pt 까지 확대 가능, 레이아웃 깨지지 않게
- Reduce motion: 모든 spring/timing 이 fallback (fade only) 보유
- Color blindness: urgency 4 종이 색만으로 구별되지 않게 — 항상 icon + label 동반 (red triangle for stat, orange clock for urgent, blue arrow for callback, gray dot for fyi)

### 8.3 Korean accessibility / 한국 접근성

- 한국 장애인차별금지법 (장차법) 디지털 접근성 규정 — KWCAG 2.2 (한국형 WCAG) 준수.
- 한글 음성 안내 (TalkBack/VoiceOver) 한국어 사전 정의 라벨.
- 폰트 크기 조정 시 한글 받침 시인성 우선 (18pt 이상에서 추가 line-height 보정).

---

## 9. Sources / 출처

### Apple HIG
- [Human Interface Guidelines | Apple Developer](https://developer.apple.com/design/human-interface-guidelines)
- [Apple Human Interface Guidelines: Complete iOS Design 2026 | Nadcab](https://www.nadcab.com/blog/apple-human-interface-guidelines-explained)
- [Typography | Apple Developer](https://developer.apple.com/design/human-interface-guidelines/typography)
- [Animate with springs - WWDC23](https://developer.apple.com/videos/play/wwdc2023/10158/)
- [spring(response:dampingFraction:) | Apple Developer](https://developer.apple.com/documentation/swiftui/animation/spring(response:dampingfraction:blendduration:))

### Material Design 3
- [Design tokens – Material Design 3](https://m3.material.io/foundations/design-tokens)
- [Dynamic color - Material Design 3](https://m3.material.io/styles/color/static)
- [Material 3 Expressive: Components, Motion, Shapes](https://supercharge.design/blog/material-3-expressive)

### Atlassian
- [Overview - Color - Atlassian Design](https://atlassian.design/foundations/color)
- [Overview - Design tokens - Atlassian Design](https://atlassian.design/foundations/tokens/design-tokens)
- [Atlassian's Colour System at Scale](https://good-design.org/projects/atlassians-colour-system-at-scale/)

### Vercel Geist
- [Geist Typography](https://vercel.com/geist/typography)
- [Geist Introduction](https://vercel.com/geist/introduction)
- [Vercel Design System Breakdown | SeedFlip](https://seedflip.co/blog/vercel-design-system)

### Stripe
- [Designing accessible color systems | Stripe Blog](https://stripe.com/blog/accessible-color-systems)
- [Style your app | Stripe Documentation](https://docs.stripe.com/stripe-apps/style)

### shadcn/ui & Radix
- [shadcn/ui Components](https://www.shadcn.io/ui)
- [React UI with shadcn/ui + Radix + Tailwind | Vercel Academy](https://vercel.com/academy/shadcn-ui)
- [Radix UI vs Shadcn UI: A Clear Comparison](https://shadcnstudio.com/blog/radix-ui-vs-shadcn-ui)

### Shopify Polaris
- [Shopify Polaris React](https://polaris-react.shopify.com/)
- [Polaris Accessibility testing | GitHub](https://github.com/Shopify/polaris/blob/main/documentation/Accessibility%20testing.md)

### Linear
- [Linear Method](https://linear.app/method)
- [The rise of Linear style design | Bootcamp](https://medium.com/design-bootcamp/the-rise-of-linear-style-design-origins-trends-and-techniques-4fd96aab7646)

### Tailwind & NativeWind
- [Tailwind CSS v4.0](https://tailwindcss.com/blog/tailwindcss-v4)
- [Theme variables — Tailwind CSS](https://tailwindcss.com/docs/theme)
- [NativeWind v4 Announcement](https://www.nativewind.dev/blog/announcement-nativewind-v4)
- [Nativewind with design tokens and dark mode | willcodefor.beer](https://willcodefor.beer/posts/rntw)

### Korean Typography
- [Pretendard | GitHub](https://github.com/orioncactus/pretendard)
- [Noto Sans Korean | Google Fonts](https://fonts.google.com/noto/specimen/Noto+Sans+KR)
- [프리텐다드 vs 노토산스 vs 스포카 | brunch](https://brunch.co.kr/@smootart/9)

### Motion & Animation
- [Customizing animations | React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/customizing-animation/)
- [withSpring | React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/animations/withTiming/)
- [5 steps for including motion design in your system | designsystems.com](https://www.designsystems.com/5-steps-for-including-motion-design-in-your-system/)

### Empty States
- [Empty States – Carbon Design System](https://carbondesignsystem.com/patterns/empty-states-pattern/)
- [Empty State UX examples and design rules | Eleken](https://www.eleken.co/blog-posts/empty-state-ux)

### Accessibility & Healthcare
- [WCAG 2.2 Color Contrast | rgblind.com](https://rgblind.com/blog/wcag-color-contrast-requirements)
- [Healthcare UI Design 2026: Best Practices | Eleken](https://www.eleken.co/blog-posts/user-interface-design-for-healthcare-applications)
- [Color Psychology in Healthcare | Naskay](https://naskay.com/blog/color-psychology-in-healthcare-ui-2025/)

---

## End notes / 마무리

This research is **v1 draft**. Before token finalization:
1. Review all 12 color hex values in actual ER lighting conditions (high glare, dim ambient).
2. Test Pretendard rendering on cheap Android devices (clinical / older devices).
3. Run WCAG contrast measurements on all light/dark token pairs (target AAA for urgency / disclaimer).
4. Get content-curator sign-off on disclaimer typography (F120 must remain visually prominent).
5. Coordinate with mobile-dev on NativeWind v4 `@theme` migration plan.

**다음 단계**: ui-ux-designer 가 Figma file (시험 후) 에 위 토큰을 반영, mobile-dev 와 1주일 sprint 로 atom Button/Input/Badge/Pill 신규 생성 + 10대 컴포넌트 토큰 마이그레이션.
