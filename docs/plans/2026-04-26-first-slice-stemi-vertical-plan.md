# First Slice (STEMI Vertical) Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task.

**Goal:** Build a runnable Expo app that demonstrates the STEMI clinical case end-to-end (Onboarding → Home → Search → Card detail → Insurance card → Bookmarks → Wells DVT score) using only local JSON seed data — no external services required.

**Architecture:** Expo SDK 52 + expo-router file-based routes + NativeWind theme tokens + Zustand stores + TanStack Query + Drizzle/SQLite + i18next. Repository pattern abstracts data sources so HTTP swap-in is one line of code post-exam. minisearch + curated Korean medical synonym dictionary simulates pgvector hybrid search until the backend is ready.

**Tech Stack:** TypeScript (strict) · Expo 52+ · React Native 0.76+ · expo-router · NativeWind v4 · Zustand · TanStack Query v5 · React Hook Form + Zod · Drizzle ORM + expo-sqlite · expo-secure-store · i18next · minisearch · Jest · @testing-library/react-native · lucide-react-native.

**Source design doc:** [2026-04-26-first-slice-stemi-vertical-design.md](./2026-04-26-first-slice-stemi-vertical-design.md).

---

## Phases

| Phase | Tasks | Outcome |
|---|---|---|
| 0. Bootstrap | T01–T02 | Expo scaffold runs `expo start` without error |
| 1. Foundation | T03–T11 | Theme, i18n, stores, SQLite, repos, search engine, Wells formula — all unit-tested |
| 2. Components | T12–T20 | 16 new components, all rendered in a Storybook-like dev screen |
| 3. Screens | T21–T33 | 9 real screens + 4 placeholders, navigable end-to-end |
| 4. Compliance & QA | T34–T37 | F120/F121 self-defending. Manual iOS Sim verification of STEMI flow |
| 5. Backend stub | T38 | FastAPI `/health` placeholder for git scaffold completeness |

**Commit strategy:** First commit (T02) bundles the entire Phase 0 scaffold + the existing Phase 0 deliverables (PRD, ARCHITECTURE, DESIGN, features.json, content samples, policies, Atelier agents) as `chore: initial scaffold`. After that, each task ends with an atomic feature commit using Conventional Commits.

**Branch strategy:** Work on `feat/first-slice-stemi` per CLAUDE.md branch policy. PR to main when Phase 4 is green.

---

## Phase 0 — Bootstrap

### Task T01: Pre-flight environment check

**Files:** none (terminal commands only)

**Why this matters:** Expo SDK 52 requires Node 22 LTS and watchman. Failing fast saves 30 minutes of cryptic errors later.

**Step 1: Verify toolchain**

```bash
node -v          # expect v22.x
npm -v           # expect 10.x
which watchman   # expect a path; if not, brew install watchman
xcode-select -p  # expect /Applications/Xcode.app/...
git --version
```

**Step 2: If any check fails, install missing tool, re-run.**

**Step 3: Verify directory state**

```bash
cd "/Users/darrenjung/Documents/0 Guideone"
ls -la           # confirm CLAUDE.md, docs/, content/ exist; mobile/ should NOT exist yet
```

**Step 4: Commit nothing.** No files changed.

---

### Task T02: Scaffold Expo app + install all dependencies

**Files:**
- Create: `mobile/` (full Expo template)
- Create: `mobile/package.json`, `mobile/tsconfig.json`, `mobile/app.json`
- Create: `.gitignore`, `.env.example` (project root, per scripts/setup.sh template)
- Create: `mobile/.env.example`

**Step 1: Create Expo app**

```bash
cd "/Users/darrenjung/Documents/0 Guideone"
npx create-expo-app@latest mobile --template default --no-install
```

**Step 2: Install runtime deps**

```bash
cd mobile
npm install
npm install zustand @tanstack/react-query react-hook-form zod
npm install nativewind tailwindcss@3
npm install expo-router expo-sqlite expo-secure-store expo-image expo-localization
npm install lucide-react-native react-native-svg
npm install @sentry/react-native
npm install drizzle-orm
npm install i18next react-i18next
npm install minisearch
npm install date-fns
```

**Step 3: Install dev deps**

```bash
npm install -D typescript @types/react @types/react-native
npm install -D jest @types/jest jest-expo @testing-library/react-native @testing-library/jest-native
npm install -D drizzle-kit
npm install -D eslint @react-native/eslint-config @typescript-eslint/parser @typescript-eslint/eslint-plugin
npm install -D prettier eslint-config-prettier
```

**Step 4: Verify it boots**

```bash
npx expo start --ios &
# Wait until "Bundled" appears in terminal
# In another terminal: kill the process or press Ctrl+C
```

Expected: Metro bundler runs without error. iOS Simulator opens with default Expo welcome screen.

**Step 5: Write project-root .gitignore (per setup.sh template — file is already in setup.sh, just materialize it)**

Already in `scripts/setup.sh` step 3. Run:
```bash
bash scripts/setup.sh
```

But this also tries to scaffold mobile/ and backend/ — so instead, copy only the .gitignore + .env.example sections manually if mobile already scaffolded.

If `scripts/setup.sh` already produced `.gitignore` and `.env.example`, skip.

**Step 6: First commit (Phase 0 scaffold)**

```bash
cd "/Users/darrenjung/Documents/0 Guideone"
git init -b main 2>/dev/null || true
git remote add origin https://github.com/ingo-lab/Guideone.git 2>/dev/null || true

git add .gitignore .env.example
git add CLAUDE.md README.md docs/ content/ policies/ features.json scripts/ atelier-agents/ atelier-commands/ .claude/
git add mobile/  # full Expo scaffold
git add docs/plans/2026-04-26-first-slice-stemi-vertical-design.md
git add docs/plans/2026-04-26-first-slice-stemi-vertical-plan.md

git commit -m "$(cat <<'EOF'
chore: initial scaffold

Atelier+ deliverables (PRD, ARCHITECTURE, DESIGN, features.json,
content samples, policies) + Expo SDK 52 mobile scaffold +
first-slice design + implementation plan.

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
)"
```

**Step 7: Create feature branch**

```bash
git checkout -b feat/first-slice-stemi
```

---

## Phase 1 — Foundation

### Task T03: Design tokens → tailwind.config.ts

**Files:**
- Create: `mobile/tailwind.config.ts`
- Create: `mobile/global.css` (or `mobile/src/global.css`)
- Modify: `mobile/babel.config.js` (add nativewind preset)
- Modify: `mobile/metro.config.js` (add nativewind metro)
- Modify: `mobile/app/_layout.tsx` (import global.css)

**Step 1: Translate DESIGN.md §2 tokens into tailwind config**

```ts
// mobile/tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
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
          50:'#E6F4F4',100:'#BFE3E3',200:'#80C7C7',300:'#40AAAA',
          400:'#1F8F8F',500:'#0F7575',600:'#0B5C5C',700:'#084848',
          800:'#053535',900:'#022222',
        },
        rec: {
          classI: '#22C55E', classIIa: '#A3E635', classIIb: '#F59E0B', classIII: '#EF4444',
          levelA: '#3B82F6', levelB: '#8B5CF6', levelC: '#A78BFA',
        },
        ins: {
          covered: '#22C55E', selective: '#F59E0B', nonCovered: '#94A3B8',
          full100: '#3B82F6', deprecated: '#EF4444',
        },
        success: '#22C55E', warning: '#F59E0B', danger: '#EF4444', info: '#3B82F6',
      },
      fontFamily: {
        sans: ['Pretendard', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        '2xs': ['11px',{lineHeight:'14px'}],
        xs:   ['12px',{lineHeight:'16px'}],
        sm:   ['14px',{lineHeight:'20px'}],
        base: ['16px',{lineHeight:'24px'}],
        lg:   ['18px',{lineHeight:'26px'}],
        xl:   ['20px',{lineHeight:'28px'}],
        '2xl':['24px',{lineHeight:'32px'}],
        '3xl':['30px',{lineHeight:'38px'}],
        '4xl':['36px',{lineHeight:'44px'}],
      },
      borderRadius: {
        none:'0', sm:'6px', md:'10px', lg:'14px', xl:'18px', full:'9999px',
      },
    },
  },
  plugins: [],
};
export default config;
```

**Step 2: babel.config.js**

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
```

**Step 3: global.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**Step 4: Import global.css in root layout**

```tsx
// mobile/app/_layout.tsx (top of file)
import '../global.css';
```

**Step 5: Smoke test — render a colored box**

In `mobile/app/index.tsx`, replace contents with `<View className="flex-1 bg-bg-primary items-center justify-center"><Text className="text-fg-primary text-2xl">GuideOne</Text></View>`. Run `npx expo start --ios`. Confirm dark background + light text.

**Step 6: Commit**

```bash
git add mobile/tailwind.config.ts mobile/global.css mobile/babel.config.js mobile/metro.config.js mobile/app/_layout.tsx mobile/app/index.tsx
git commit -m "feat(mobile): add design tokens via NativeWind"
```

---

### Task T04: i18n setup (i18next + ko/en JSON)

**Files:**
- Create: `mobile/src/i18n/index.ts`
- Create: `mobile/src/i18n/ko.json`
- Create: `mobile/src/i18n/en.json`
- Create: `mobile/src/i18n/I18nProvider.tsx`
- Modify: `mobile/app/_layout.tsx` (wrap with I18nProvider)

**Step 1: Initial UI string sets**

```json
// mobile/src/i18n/ko.json (subset — full set built up as screens land)
{
  "app": { "name": "GuideOne", "demo_badge": "DEMO · 로컬 데이터" },
  "onboarding": {
    "title": "시작하기 전에",
    "intro": "본 앱은 학회 가이드라인을 학습·참고용으로 요약·인용하는 도구입니다.",
    "consent_disclaimer": "본 앱은 의료기기가 아니며 진단·치료 결정 도구가 아닙니다.",
    "agree_button": "동의하고 시작",
    "segment_label": "본인 segment 를 선택해주세요"
  },
  "tabs": { "home": "홈", "search": "검색", "scores": "점수", "bookmarks": "즐겨찾기", "profile": "내 정보", "learn": "학습" },
  "search": { "placeholder": "가이드라인·약·점수 검색", "no_results": "검색 결과 없음", "suggestions": "추천 검색어" },
  "card": { "lang_toggle": "한국어 / English", "bookmark": "즐겨찾기", "related_scores": "관련 점수", "source": "출처", "reviewed": "검수" },
  "insurance": { "copay": "자기부담률", "indications": "인정기준", "warnings": "주의" },
  "disclaimer": {
    "card_footer": "본 정보는 학회 가이드라인 인용·요약이며, 교육·참고용입니다. 진료 판단은 의료진의 책임입니다.",
    "insurance_footer": "본 정보는 HIRA 고시·학회 가이드라인 참고용이며, 정확한 보험 처리는 원무과 또는 건강보험심사평가원 확인이 필요합니다."
  }
}
```

```json
// mobile/src/i18n/en.json (mirror — same keys)
{ ...English equivalents... }
```

**Step 2: i18next bootstrap**

```ts
// mobile/src/i18n/index.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ko from './ko.json';
import en from './en.json';

i18n.use(initReactI18next).init({
  resources: { ko: { translation: ko }, en: { translation: en } },
  lng: 'ko',
  fallbackLng: 'ko',
  interpolation: { escapeValue: false },
  compatibilityJSON: 'v4',
});

export default i18n;
```

**Step 3: Provider component**

```tsx
// mobile/src/i18n/I18nProvider.tsx
import { I18nextProvider } from 'react-i18next';
import i18n from './index';
import { useEffect } from 'react';
import { useSettingsStore } from '@/stores/settings';

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const lang = useSettingsStore((s) => s.lang);
  useEffect(() => { i18n.changeLanguage(lang); }, [lang]);
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
```

**Step 4: Wire into root layout** (will be revisited in T21)

**Step 5: Commit**

```bash
git add mobile/src/i18n/
git commit -m "feat(mobile): add i18next ko/en setup"
```

---

### Task T05: Zustand stores (auth, settings, onboarding)

**Files:**
- Create: `mobile/src/stores/auth.ts`
- Create: `mobile/src/stores/settings.ts`
- Create: `mobile/src/stores/onboarding.ts`
- Create: `mobile/tests/stores/stores.test.ts`

**Step 1: Write failing test first**

```ts
// mobile/tests/stores/stores.test.ts
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';
import { useOnboardingStore } from '@/stores/onboarding';

describe('authStore', () => {
  beforeEach(() => useAuthStore.setState({ user: null }));
  it('starts with no user', () => {
    expect(useAuthStore.getState().user).toBeNull();
  });
  it('signs in with mock user', () => {
    useAuthStore.getState().signInMock({ email: 'darren@cnu.ac.kr', segment: 'student' });
    expect(useAuthStore.getState().user?.segment).toBe('student');
    expect(useAuthStore.getState().user?.kind).toBe('demo');
  });
});

describe('settingsStore', () => {
  it('default lang ko, theme dark', () => {
    expect(useSettingsStore.getState().lang).toBe('ko');
    expect(useSettingsStore.getState().theme).toBe('dark');
  });
});

describe('onboardingStore', () => {
  it('not onboarded by default', () => {
    expect(useOnboardingStore.getState().onboardedAt).toBeNull();
  });
  it('marks onboarded with timestamp', () => {
    useOnboardingStore.getState().markOnboarded();
    expect(useOnboardingStore.getState().onboardedAt).toBeTruthy();
  });
});
```

**Step 2: Run — expect FAIL ("module not found")**

```bash
cd mobile && npx jest tests/stores/stores.test.ts
```

**Step 3: Implement stores**

```ts
// mobile/src/stores/settings.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Lang = 'ko' | 'en';
type Theme = 'dark' | 'light' | 'system';

interface SettingsState {
  lang: Lang;
  theme: Theme;
  fontScale: number;        // 0.75 .. 1.5
  setLang: (l: Lang) => void;
  setTheme: (t: Theme) => void;
  setFontScale: (s: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      lang: 'ko',
      theme: 'dark',
      fontScale: 1.0,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setFontScale: (fontScale) => set({ fontScale }),
    }),
    { name: 'go.settings', storage: createJSONStorage(() => AsyncStorage) }
  )
);
```

```ts
// mobile/src/stores/onboarding.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface OnboardingState {
  onboardedAt: string | null;
  disclaimerAcceptedAt: string | null;
  markOnboarded: () => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      onboardedAt: null,
      disclaimerAcceptedAt: null,
      markOnboarded: () => {
        const now = new Date().toISOString();
        set({ onboardedAt: now, disclaimerAcceptedAt: now });
      },
      reset: () => set({ onboardedAt: null, disclaimerAcceptedAt: null }),
    }),
    { name: 'go.onboarding', storage: createJSONStorage(() => AsyncStorage) }
  )
);
```

```ts
// mobile/src/stores/auth.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { secureStorage } from '@/lib/secureStorage';   // wrapper around expo-secure-store

export type Segment = 'student' | 'intern' | 'r1' | 'r2' | 'r3' | 'r4' | 'fellow' | 'attending' | 'researcher';

interface DemoUser {
  kind: 'demo';
  email: string;
  segment: Segment;
  university?: string;
}

interface AuthState {
  user: DemoUser | null;
  signInMock: (input: { email: string; segment: Segment; university?: string }) => void;
  signOut: () => void;
  setSegment: (s: Segment) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      signInMock: (input) => set({ user: { kind: 'demo', ...input } }),
      signOut: () => set({ user: null }),
      setSegment: (segment) => {
        const u = get().user;
        if (u) set({ user: { ...u, segment } });
      },
    }),
    { name: 'go.auth', storage: createJSONStorage(() => secureStorage) }
  )
);
```

Also create `mobile/src/lib/secureStorage.ts` wrapping expo-secure-store with the AsyncStorage-compatible API zustand expects.

**Step 4: Add async-storage**

```bash
npm install @react-native-async-storage/async-storage
```

**Step 5: Run tests — expect PASS**

```bash
npx jest tests/stores/stores.test.ts
```

**Step 6: Commit**

```bash
git add mobile/src/stores/ mobile/src/lib/secureStorage.ts mobile/tests/stores/ mobile/package.json
git commit -m "feat(mobile): add zustand stores (auth, settings, onboarding)"
```

---

### Task T06: SQLite + Drizzle schema + migration

**Files:**
- Create: `mobile/src/data/db/schema.ts`
- Create: `mobile/src/data/db/index.ts` (drizzle client)
- Create: `mobile/src/data/db/migrate.ts`
- Create: `mobile/drizzle.config.ts`
- Create: `mobile/tests/data/db.test.ts`

**Step 1: Schema**

```ts
// mobile/src/data/db/schema.ts
import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';

export const bookmark = sqliteTable('bookmark', {
  cardId: text('card_id').notNull(),
  userId: text('user_id').notNull().default('demo'),
  note: text('note'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
}, (t) => ({ pk: primaryKey({ columns: [t.userId, t.cardId] }) }));

export const viewHistory = sqliteTable('view_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  cardId: text('card_id').notNull(),
  userId: text('user_id').notNull().default('demo'),
  viewedAt: integer('viewed_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
});

export const searchHistory = sqliteTable('search_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  query: text('query').notNull(),
  lang: text('lang').notNull(),
  resultsCount: integer('results_count').notNull(),
  clickedCardId: text('clicked_card_id'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
});

export const pendingSync = sqliteTable('pending_sync', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  action: text('action').notNull(),     // 'bookmark.add' | 'bookmark.remove' | ...
  payload: text('payload').notNull(),    // JSON
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
});
```

**Step 2: Drizzle config**

```ts
// mobile/drizzle.config.ts
import type { Config } from 'drizzle-kit';
export default {
  schema: './src/data/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'expo',
} satisfies Config;
```

**Step 3: Generate migrations**

```bash
cd mobile
npx drizzle-kit generate
```

**Step 4: Migration runner**

```ts
// mobile/src/data/db/migrate.ts
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../../../drizzle/migrations';

export async function runMigrations() {
  const sqlite = openDatabaseSync('guideone.db');
  const db = drizzle(sqlite);
  await migrate(db, migrations);
  return db;
}
```

**Step 5: db client export**

```ts
// mobile/src/data/db/index.ts
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
const sqlite = openDatabaseSync('guideone.db');
export const db = drizzle(sqlite);
export * from './schema';
```

**Step 6: Tests** (use `:memory:` for tests via mock — defer DB integration test to T08/T09 repos)

**Step 7: Commit**

```bash
git add mobile/src/data/db/ mobile/drizzle/ mobile/drizzle.config.ts
git commit -m "feat(mobile): add Drizzle SQLite schema (bookmark, view_history, search_history, pending_sync)"
```

---

### Task T07: Repository interfaces (TS only, no impl yet)

**Files:**
- Create: `mobile/src/data/repos/types.ts` (shared domain types)
- Create: `mobile/src/data/repos/GuidelineRepo.ts`
- Create: `mobile/src/data/repos/InsuranceRepo.ts`
- Create: `mobile/src/data/repos/SearchRepo.ts`
- Create: `mobile/src/data/repos/BookmarkRepo.ts`
- Create: `mobile/src/data/repos/ScoreRepo.ts`
- Create: `mobile/src/data/repos/RepoProvider.tsx`

**Step 1: Domain types**

```ts
// mobile/src/data/repos/types.ts
export type Lang = 'ko' | 'en';
export type Recommendation = 'Class I' | 'Class IIa' | 'Class IIb' | 'Class III' | null;
export type EvidenceLevel = 'Level A' | 'Level B' | 'Level C' | null;

export type CardSection =
  | { type: 'criteria_list'; heading?: string; items: string[] }
  | { type: 'note'; heading?: string; text: string }
  | { type: 'algorithm'; steps: { step: number; label: string; detail: string; rec?: string }[] }
  | { type: 'decision_tree'; branches: { condition: string; action: string; rec?: string; note?: string }[] }
  | { type: 'drug_list'; items: { drug: string; duration?: string; indication?: string; rec?: string }[] }
  | { type: 'warning_list'; items: string[] };

export interface CardBody { sections: CardSection[]; }

export interface Card {
  id: string;
  guidelineId: string;
  cardType: 'diagnosis' | 'treatment' | 'drug' | 'score' | 'caution';
  orderIdx: number;
  recommendation: Recommendation;
  evidenceLevel: EvidenceLevel;
  titleKo: string;
  titleEn?: string;
  bodyKo: CardBody;
  bodyEn?: CardBody;
  linkedScores?: string[];
  linkedInsuranceCodes?: string[];
}

export interface Guideline {
  id: string;
  society: { code: string; nameKo: string; nameEn: string; region: string };
  titleKo: string;
  titleEn?: string;
  topicCode: string;
  version: string;
  publishedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  status: 'draft' | 'reviewed' | 'published';
  sourceUrl?: string;
}

export interface GuidelineWithCards extends Guideline { cards: Card[]; }

export interface InsuranceCard {
  id: string;
  ediCode?: string;
  kdcCode?: string;
  itemType: 'procedure' | 'drug' | 'test' | 'device';
  nameKo: string;
  nameEn?: string;
  coverageClass: '급여' | '비급여' | '선별급여' | '100/100';
  patientSharePct: Record<string, number>;
  indications: { approved: string[]; exclusions?: string[] };
  noticeId: string;
  noticeDate: string;       // ISO date — augmented from quarterly notation
  sourceUrl?: string;
  warnings?: string[];
  reviewedAt?: string;
  linkedCardIds?: string[];
}

export interface SearchResult {
  id: string;
  docType: 'card' | 'insurance';
  titleKo: string;
  titleEn?: string;
  snippet: string;
  score: number;
  recommendation?: Recommendation;
  reviewedAt?: string;
  metadata?: Record<string, unknown>;
}

export interface SearchQuery { q: string; lang: Lang; docType?: ('card'|'insurance')[]; society?: string[]; year?: number[]; limit?: number; }
```

**Step 2: Repo interfaces** — minimal, exactly what screens need

```ts
// mobile/src/data/repos/GuidelineRepo.ts
import { GuidelineWithCards, Card } from './types';
export interface GuidelineRepo {
  getById(id: string): Promise<GuidelineWithCards | null>;
  getCardById(cardId: string): Promise<{ card: Card; guideline: GuidelineWithCards } | null>;
}

// mobile/src/data/repos/InsuranceRepo.ts
import { InsuranceCard } from './types';
export interface InsuranceRepo {
  getByCode(code: string): Promise<InsuranceCard | null>;
  list(): Promise<InsuranceCard[]>;
}

// mobile/src/data/repos/SearchRepo.ts
import { SearchQuery, SearchResult } from './types';
export interface SearchRepo {
  search(query: SearchQuery): Promise<SearchResult[]>;
}

// mobile/src/data/repos/BookmarkRepo.ts
export interface BookmarkRepo {
  list(): Promise<string[]>;             // card ids
  toggle(cardId: string): Promise<boolean>; // returns new state (true = bookmarked)
  isBookmarked(cardId: string): Promise<boolean>;
}

// mobile/src/data/repos/ScoreRepo.ts
import { ClinicalScore, ScoreInputs, ScoreResult } from './types';
export interface ScoreRepo {
  list(): Promise<ClinicalScore[]>;
  getByCode(code: string): Promise<ClinicalScore | null>;
  calculate(code: string, inputs: ScoreInputs): Promise<ScoreResult>;
}
```

(extend `types.ts` with `ClinicalScore`, `ScoreInputs`, `ScoreResult`.)

**Step 3: RepoProvider context**

```tsx
// mobile/src/data/repos/RepoProvider.tsx
import { createContext, useContext } from 'react';
import { GuidelineRepo } from './GuidelineRepo';
import { InsuranceRepo } from './InsuranceRepo';
import { SearchRepo } from './SearchRepo';
import { BookmarkRepo } from './BookmarkRepo';
import { ScoreRepo } from './ScoreRepo';

export interface Repos { guideline: GuidelineRepo; insurance: InsuranceRepo; search: SearchRepo; bookmark: BookmarkRepo; score: ScoreRepo; }

const RepoContext = createContext<Repos | null>(null);

export function RepoProvider({ repos, children }: { repos: Repos; children: React.ReactNode }) {
  return <RepoContext.Provider value={repos}>{children}</RepoContext.Provider>;
}

export function useRepos(): Repos {
  const r = useContext(RepoContext);
  if (!r) throw new Error('useRepos must be used within RepoProvider');
  return r;
}
```

**Step 4: Commit**

```bash
git add mobile/src/data/repos/
git commit -m "feat(mobile): add repository interfaces + RepoProvider context"
```

---

### Task T08: LocalJsonGuidelineRepo (TDD)

**Files:**
- Create: `mobile/src/data/seed/stemi.ts` (typed re-export of content/samples/stemi-card.json)
- Create: `mobile/src/data/repos/local/LocalJsonGuidelineRepo.ts`
- Create: `mobile/tests/data/LocalJsonGuidelineRepo.test.ts`

**Step 1: Test first**

```ts
// mobile/tests/data/LocalJsonGuidelineRepo.test.ts
import { LocalJsonGuidelineRepo } from '@/data/repos/local/LocalJsonGuidelineRepo';

describe('LocalJsonGuidelineRepo', () => {
  const repo = new LocalJsonGuidelineRepo();

  it('returns the STEMI guideline by id with all 5 cards', async () => {
    const g = await repo.getById('gl_stemi_ksc_2024');
    expect(g).not.toBeNull();
    expect(g!.cards).toHaveLength(5);
    expect(g!.titleKo).toContain('STEMI');
    expect(g!.society.code).toBe('ksc');
  });

  it('returns a single card with parent guideline', async () => {
    const result = await repo.getCardById('card_stemi_initial_tx');
    expect(result).not.toBeNull();
    expect(result!.card.cardType).toBe('treatment');
    expect(result!.card.bodyKo.sections[0].type).toBe('algorithm');
    expect(result!.guideline.cards).toHaveLength(5);
  });

  it('returns null for unknown ids', async () => {
    expect(await repo.getById('bogus')).toBeNull();
    expect(await repo.getCardById('bogus')).toBeNull();
  });
});
```

**Step 2: Run — expect FAIL**

**Step 3: Seed loader**

```ts
// mobile/src/data/seed/stemi.ts
import raw from '../../../../content/samples/stemi-card.json';
import type { GuidelineWithCards } from '../repos/types';

// transformation: snake_case JSON → camelCase domain types
export const STEMI_GUIDELINE: GuidelineWithCards = {
  id: raw.guideline.id,
  society: {
    code: raw.guideline.society.code,
    nameKo: raw.guideline.society.name_ko,
    nameEn: raw.guideline.society.name_en,
    region: raw.guideline.society.region,
  },
  titleKo: raw.guideline.title_ko,
  titleEn: raw.guideline.title_en,
  topicCode: raw.guideline.topic_code,
  version: raw.guideline.version,
  publishedAt: raw.guideline.published_at,
  status: 'draft',
  sourceUrl: raw.guideline.source_url,
  cards: raw.cards.map((c: any) => ({
    id: c.id,
    guidelineId: raw.guideline.id,
    cardType: c.card_type,
    orderIdx: c.order_idx,
    recommendation: c.recommendation ?? null,
    evidenceLevel: c.evidence_level ?? null,
    titleKo: c.title_ko,
    titleEn: c.title_en,
    bodyKo: c.body_ko,
    bodyEn: c.body_en,
    linkedScores: c.linked_scores ?? [],
    linkedInsuranceCodes: c.linked_insurance_codes ?? [],
  })),
};
```

(Add `resolveJsonModule: true` and the `metro.config.js` `assetExts`/`sourceExts` if needed for `.json` outside src tree. If transform is awkward, copy stemi-card.json into `mobile/src/data/seed/stemi-card.json` and read from there.)

**Step 4: Repo implementation**

```ts
// mobile/src/data/repos/local/LocalJsonGuidelineRepo.ts
import type { GuidelineRepo } from '../GuidelineRepo';
import { STEMI_GUIDELINE } from '../../seed/stemi';

export class LocalJsonGuidelineRepo implements GuidelineRepo {
  private guidelines = [STEMI_GUIDELINE];

  async getById(id: string) {
    return this.guidelines.find(g => g.id === id) ?? null;
  }

  async getCardById(cardId: string) {
    for (const g of this.guidelines) {
      const card = g.cards.find(c => c.id === cardId);
      if (card) return { card, guideline: g };
    }
    return null;
  }
}
```

**Step 5: Run tests — expect PASS**

**Step 6: Commit**

```bash
git add mobile/src/data/seed/ mobile/src/data/repos/local/LocalJsonGuidelineRepo.ts mobile/tests/data/LocalJsonGuidelineRepo.test.ts
git commit -m "feat(mobile): add LocalJsonGuidelineRepo with STEMI seed"
```

---

### Task T09: Augment insurance seed + LocalJsonInsuranceRepo (TDD)

**Files:**
- Modify: `content/samples/stemi-insurance-cards.json` (add `_reviewed_at` ISO dates per card; transform `notice_date "2024-Q1"` → `notice_date "2024-03-15"` ISO)
- Create: `mobile/src/data/seed/insurance.ts`
- Create: `mobile/src/data/repos/local/LocalJsonInsuranceRepo.ts`
- Create: `mobile/tests/data/LocalJsonInsuranceRepo.test.ts`

**Step 1: Augment seed JSON**

For each of the 5 insurance cards, add:
- `"notice_date": "2024-03-15"` (replace "2024-Q1")
- `"_reviewed_at": "2025-12-15"` (set so first slice exercises 90+ day warning, ~5 months ago)

**Step 2: Test**

```ts
// mobile/tests/data/LocalJsonInsuranceRepo.test.ts
import { LocalJsonInsuranceRepo } from '@/data/repos/local/LocalJsonInsuranceRepo';

const repo = new LocalJsonInsuranceRepo();

describe('LocalJsonInsuranceRepo', () => {
  it('returns Aspirin by KDC code', async () => {
    const c = await repo.getByCode('KDC_ASA');
    expect(c).not.toBeNull();
    expect(c!.itemType).toBe('drug');
    expect(c!.coverageClass).toBe('급여');
  });

  it('returns PCI by EDI code', async () => {
    const c = await repo.getByCode('EDI_M6571');
    expect(c).not.toBeNull();
    expect(c!.ediCode).toBe('M6571');
  });

  it('returns null for unknown', async () => {
    expect(await repo.getByCode('NOPE')).toBeNull();
  });
});
```

**Step 3: Implement** — analog to T08.

**Step 4: PASS + commit**

```bash
git add content/samples/stemi-insurance-cards.json mobile/src/data/seed/insurance.ts mobile/src/data/repos/local/LocalJsonInsuranceRepo.ts mobile/tests/data/LocalJsonInsuranceRepo.test.ts
git commit -m "feat(mobile): add insurance repo + ISO-date augment of seed"
```

---

### Task T10: Search engine — minisearch + Korean medical synonym dict (TDD)

**Files:**
- Create: `mobile/src/features/search/synonyms.ts`
- Create: `mobile/src/features/search/searchIndex.ts`
- Create: `mobile/src/data/repos/local/LocalSearchRepo.ts`
- Create: `mobile/tests/features/search.test.ts`

**Step 1: Synonym dictionary (★ user contribution requested)**

```ts
// mobile/src/features/search/synonyms.ts
// Bidirectional Korean ↔ English medical synonym pairs.
// Critical for F010 acceptance: "심근경색 = MI = STEMI 일부 매칭".
//
// Curation rule: each entry is a *cluster* of synonyms that should match each other.
// Keep the cluster size small (3-5) — overgeneralization hurts precision.

export const SYNONYM_CLUSTERS: string[][] = [
  // STEMI scope (Phase 0)
  ['흉통', 'chest pain'],
  ['심근경색', 'MI', 'myocardial infarction'],
  ['STEMI', 'ST분절상승 심근경색', 'ST elevation MI'],
  ['NSTEMI', 'non-ST elevation MI', 'NSTE-ACS'],
  ['ACS', '급성관상동맥증후군', 'acute coronary syndrome'],
  ['관상동맥', 'coronary artery', 'CAD', '관상동맥질환'],
  ['재관류', 'reperfusion'],
  ['혈전용해제', 'fibrinolytic', 'thrombolytic', 'tPA'],
  ['관상동맥성형술', 'PCI', 'percutaneous coronary intervention', '경피적 관상동맥중재술'],
  ['심전도', 'ECG', 'EKG', 'electrocardiogram'],
  ['아스피린', 'aspirin', 'ASA'],
  ['클로피도그렐', 'clopidogrel', 'plavix'],
  ['티카그렐러', 'ticagrelor', 'brilinta'],
  ['헤파린', 'heparin', 'UFH', 'unfractionated heparin'],
  ['에녹사파린', 'enoxaparin', 'lovenox', 'LMWH'],
  ['알테플라제', 'alteplase', 'tPA'],
  // copay / coverage
  ['자기부담률', '본인부담률', 'copay', 'coinsurance'],
  ['급여', 'covered'],
  ['선별급여', 'selective coverage'],
  ['고시', 'notice', 'announcement'],
  // generic
  ['약', '약물', 'drug', 'medication'],
  ['치료', 'treatment', 'therapy'],
  ['진단', 'diagnosis', 'dx'],
];

// Build lookup maps
export const synonymExpand = (() => {
  const map = new Map<string, Set<string>>();
  for (const cluster of SYNONYM_CLUSTERS) {
    const set = new Set(cluster.map(s => s.toLowerCase()));
    for (const term of cluster) map.set(term.toLowerCase(), set);
  }
  return (q: string): string[] => {
    const lc = q.toLowerCase().trim();
    return Array.from(map.get(lc) ?? new Set([lc]));
  };
})();
```

> **Note (★ for Darren — request for input):** This dict is hand-curated for the STEMI slice. Once you're back from exam, please review and either confirm or correct:
> - Are 'tPA' clusters with 'fibrinolytic' AND 'alteplase' both right? (alteplase is *a* tPA but not the only one — could overmatch.)
> - Any STEMI-relevant medical terms missing from this list that you'd want a CNU R1 to find?

**Step 2: Test the engine**

```ts
// mobile/tests/features/search.test.ts
import { buildSearchIndex, searchAll } from '@/features/search/searchIndex';
import { LocalSearchRepo } from '@/data/repos/local/LocalSearchRepo';

beforeAll(() => buildSearchIndex());

const repo = new LocalSearchRepo();

describe('search engine', () => {
  it('matches Korean term to Korean card', async () => {
    const res = await repo.search({ q: '흉통', lang: 'ko' });
    expect(res.length).toBeGreaterThan(0);
    expect(res[0].titleKo).toMatch(/STEMI|진단|관상/);
  });

  it('matches English term to Korean card via synonym dict', async () => {
    const res = await repo.search({ q: 'STEMI', lang: 'ko' });
    expect(res.length).toBeGreaterThan(0);
  });

  it('matches abbreviation MI to STEMI cards', async () => {
    const res = await repo.search({ q: 'MI', lang: 'ko' });
    expect(res.length).toBeGreaterThan(0);
  });

  it('1-char query uses prefix only (no fuzzy)', async () => {
    const res = await repo.search({ q: '흉', lang: 'ko' });
    expect(res.length).toBeGreaterThan(0);
  });

  it('returns empty for total nonsense', async () => {
    const res = await repo.search({ q: 'zzzzzqqqq', lang: 'ko' });
    expect(res).toHaveLength(0);
  });

  it('filters by docType=insurance', async () => {
    const res = await repo.search({ q: 'aspirin', lang: 'ko', docType: ['insurance'] });
    expect(res.every(r => r.docType === 'insurance')).toBe(true);
  });
});
```

**Step 3: Run — FAIL**

**Step 4: Implement index + repo**

```ts
// mobile/src/features/search/searchIndex.ts
import MiniSearch from 'minisearch';
import { STEMI_GUIDELINE } from '@/data/seed/stemi';
import { INSURANCE_CARDS } from '@/data/seed/insurance';
import { synonymExpand } from './synonyms';
import type { SearchResult } from '@/data/repos/types';

interface IndexedDoc {
  id: string;
  docType: 'card' | 'insurance';
  titleKo: string;
  titleEn: string;
  body: string;          // flattened searchable text (ko + en + synonyms)
  society?: string;
  year?: number;
  reviewedAt?: string;
  recommendation?: string | null;
}

let mini: MiniSearch<IndexedDoc> | null = null;
let docs: IndexedDoc[] = [];

function flattenCardBody(card: any): string {
  const parts: string[] = [];
  for (const lang of ['bodyKo', 'bodyEn'] as const) {
    const b = card[lang];
    if (!b?.sections) continue;
    for (const s of b.sections) {
      if (s.heading) parts.push(s.heading);
      if (s.text) parts.push(s.text);
      if (Array.isArray(s.items)) {
        for (const it of s.items) parts.push(typeof it === 'string' ? it : Object.values(it).join(' '));
      }
      if (Array.isArray(s.steps)) for (const st of s.steps) parts.push(`${st.label} ${st.detail}`);
      if (Array.isArray(s.branches)) for (const br of s.branches) parts.push(`${br.condition} ${br.action} ${br.note ?? ''}`);
    }
  }
  return parts.join(' ');
}

export function buildSearchIndex() {
  docs = [];
  // Cards
  for (const c of STEMI_GUIDELINE.cards) {
    docs.push({
      id: c.id,
      docType: 'card',
      titleKo: c.titleKo,
      titleEn: c.titleEn ?? '',
      body: flattenCardBody(c),
      society: STEMI_GUIDELINE.society.code,
      year: parseInt(STEMI_GUIDELINE.version, 10) || undefined,
      reviewedAt: STEMI_GUIDELINE.reviewedAt,
      recommendation: c.recommendation,
    });
  }
  // Insurance
  for (const ic of INSURANCE_CARDS) {
    docs.push({
      id: ic.id,
      docType: 'insurance',
      titleKo: ic.nameKo,
      titleEn: ic.nameEn ?? '',
      body: [ic.coverageClass, ...(ic.indications.approved ?? []), ...(ic.warnings ?? [])].join(' '),
      reviewedAt: ic.reviewedAt,
    });
  }

  mini = new MiniSearch<IndexedDoc>({
    fields: ['titleKo', 'titleEn', 'body'],
    storeFields: ['titleKo', 'titleEn', 'docType', 'reviewedAt', 'recommendation', 'society', 'year'],
    searchOptions: {
      boost: { titleKo: 3, titleEn: 3, body: 1 },
      prefix: true,
      combineWith: 'AND',
    },
  });
  mini.addAll(docs);
}

export function searchAll(q: string, opts: { docType?: ('card'|'insurance')[]; society?: string[] } = {}): SearchResult[] {
  if (!mini) throw new Error('searchIndex not built — call buildSearchIndex() first');
  const trimmed = q.trim();
  if (!trimmed) return [];

  // Synonym expansion (each term)
  const tokens = trimmed.split(/\s+/);
  const expandedQuery = tokens.flatMap(t => synonymExpand(t)).join(' ');

  const fuzzy = trimmed.length >= 3 ? 0.2 : 0;
  const hits = mini.search(expandedQuery, { fuzzy, prefix: true, combineWith: 'OR' });

  let results = hits.map(h => ({
    id: h.id as string,
    docType: h.docType as 'card'|'insurance',
    titleKo: h.titleKo as string,
    titleEn: h.titleEn as string | undefined,
    snippet: '',  // built separately; v0 uses titleKo
    score: h.score,
    recommendation: h.recommendation ?? undefined,
    reviewedAt: h.reviewedAt,
    metadata: { society: h.society, year: h.year },
  } as SearchResult));

  if (opts.docType) results = results.filter(r => opts.docType!.includes(r.docType));
  if (opts.society) results = results.filter(r => opts.society!.includes((r.metadata as any)?.society ?? ''));
  return results.slice(0, 30);
}
```

```ts
// mobile/src/data/repos/local/LocalSearchRepo.ts
import type { SearchRepo } from '../SearchRepo';
import { searchAll } from '@/features/search/searchIndex';

export class LocalSearchRepo implements SearchRepo {
  async search(q) {
    return searchAll(q.q, { docType: q.docType, society: q.society });
  }
}
```

**Step 5: PASS, commit**

```bash
git add mobile/src/features/search/ mobile/src/data/repos/local/LocalSearchRepo.ts mobile/tests/features/search.test.ts
git commit -m "feat(mobile): add minisearch engine with Korean medical synonym dict"
```

---

### Task T11: Wells DVT score (TDD)

**Files:**
- Create: `mobile/src/features/score/wellsDvt.ts`
- Create: `mobile/src/data/repos/local/LocalScoreRepo.ts`
- Create: `mobile/tests/features/wellsDvt.test.ts`

**★ User contribution request:** The Wells DVT formula has a *9th* item that subtracts 2 points if "alternative diagnosis at least as likely as DVT". We need to confirm exact item wording. Below is the standard 9-item version — please verify against the Wells 2003 paper or your preferred source before we ship to the demo.

**Step 1: Schema + interpretation table**

```ts
// mobile/src/features/score/wellsDvt.ts
export const WELLS_DVT = {
  code: 'wells-dvt',
  nameKo: 'Wells Score (DVT)',
  nameEn: 'Wells Score for DVT',
  category: 'cardiovascular',
  items: [
    { key: 'active_cancer',          labelKo: '활동성 암 (6개월 이내 치료 또는 완화 치료)',          weight: 1 },
    { key: 'paralysis_immobilization',labelKo: '마비, 부전마비, 또는 최근 부동',                   weight: 1 },
    { key: 'recent_bedrest_surgery', labelKo: '최근 3일 이상 침상안정 또는 4주 이내 주요 수술',      weight: 1 },
    { key: 'localized_tenderness',   labelKo: '심부정맥 분포에 국한된 압통',                       weight: 1 },
    { key: 'entire_leg_swollen',     labelKo: '다리 전체 부종',                                  weight: 1 },
    { key: 'calf_swelling_3cm',      labelKo: '환측 종아리 부종 (반대측 대비 3cm 이상)',           weight: 1 },
    { key: 'pitting_edema',          labelKo: '환측에 국한된 함요부종',                            weight: 1 },
    { key: 'collateral_veins',       labelKo: '비정맥류성 표재정맥 측부순환',                      weight: 1 },
    { key: 'previous_dvt',           labelKo: '과거 DVT 병력',                                  weight: 1 },
    { key: 'alternative_dx',         labelKo: '대체 진단이 DVT 만큼 또는 더 가능성 있음',          weight: -2 },
  ] as const,
  interpretation: [
    { range: [Number.NEGATIVE_INFINITY, 0], severity: 'low',    probabilityPct: 5,  labelKo: '낮음' },
    { range: [1, 2],                         severity: 'medium', probabilityPct: 17, labelKo: '중간' },
    { range: [3, Number.POSITIVE_INFINITY],  severity: 'high',   probabilityPct: 53, labelKo: '높음' },
  ] as const,
} as const;

export type WellsDvtInputs = Record<typeof WELLS_DVT.items[number]['key'], boolean>;

export function calculateWellsDvt(inputs: WellsDvtInputs) {
  const score = WELLS_DVT.items.reduce((sum, it) => sum + (inputs[it.key] ? it.weight : 0), 0);
  const tier = WELLS_DVT.interpretation.find(t => score >= t.range[0] && score <= t.range[1])!;
  return { score, severity: tier.severity, probabilityPct: tier.probabilityPct, labelKo: tier.labelKo };
}
```

**Step 2: Test**

```ts
// mobile/tests/features/wellsDvt.test.ts
import { calculateWellsDvt, WELLS_DVT } from '@/features/score/wellsDvt';

const empty = Object.fromEntries(WELLS_DVT.items.map(i => [i.key, false])) as any;

describe('Wells DVT', () => {
  it('all false → score 0 → low', () => {
    const r = calculateWellsDvt(empty);
    expect(r.score).toBe(0);
    expect(r.severity).toBe('low');
  });
  it('two yes (excluding alternative_dx) → score 2 → medium', () => {
    const r = calculateWellsDvt({ ...empty, active_cancer: true, entire_leg_swollen: true });
    expect(r.score).toBe(2);
    expect(r.severity).toBe('medium');
  });
  it('three yes → score 3 → high', () => {
    const r = calculateWellsDvt({ ...empty, active_cancer: true, entire_leg_swollen: true, previous_dvt: true });
    expect(r.score).toBe(3);
    expect(r.severity).toBe('high');
  });
  it('alternative dx subtracts 2', () => {
    const r = calculateWellsDvt({ ...empty, active_cancer: true, alternative_dx: true });
    expect(r.score).toBe(-1);
    expect(r.severity).toBe('low');
  });
});
```

**Step 3: Implement, run, PASS.**

**Step 4: LocalScoreRepo (wraps Wells + returns ghost list for others)**

**Step 5: Commit**

```bash
git add mobile/src/features/score/ mobile/src/data/repos/local/LocalScoreRepo.ts mobile/tests/features/wellsDvt.test.ts
git commit -m "feat(mobile): add Wells DVT score calculator"
```

---

## Phase 2 — Components

> **Convention:** Each component task = (a) write component + storybook-style preview, (b) write at least 1 test for behavior or critical mapping, (c) commit. Snapshot tests only for compliance-critical components (DisclaimerFooter).

### Task T12: Atoms batch

**Files:** `mobile/src/ui/atoms/{Button,Input,Badge,Checkbox,Spinner,Divider,Tag,Icon}.tsx`

Each atom is a thin wrapper around RN primitives with NativeWind class strings + variant prop. No tests for these (covered transitively by molecule tests).

**Commit:** `feat(mobile): add atom UI components`

### Task T13: RecBadge + InsuranceBadge (TDD — mapping critical)

**Files:** `mobile/src/ui/molecules/RecBadge.tsx`, `mobile/src/ui/molecules/InsuranceBadge.tsx`, `mobile/tests/ui/RecBadge.test.tsx`

**Test first:** Class I → green check + "권고" label, Class III → red X + "비권고", null → no render.

**Implement** with mapping helper from theme tokens.

**Commit:** `feat(mobile): add RecBadge + InsuranceBadge`

### Task T14: SearchBar + FilterRow

`mobile/src/ui/molecules/SearchBar.tsx`, `mobile/src/ui/molecules/FilterRow.tsx`. Debounce 200ms baked in. Recent history dropdown wired to SQLite via `useRecentSearches()` hook (read-only in T14, write in T25).

**Commit:** `feat(mobile): add SearchBar + FilterRow`

### Task T15: GuidelineCardPreview + InsuranceCardPreview

`mobile/src/ui/molecules/GuidelineCardPreview.tsx`, `mobile/src/ui/molecules/InsuranceCardPreview.tsx`. Used in search results list.

**Commit:** `feat(mobile): add card preview components`

### Task T16: DisclaimerFooter + DemoBadge (★ critical, snapshot test)

**Files:** `mobile/src/ui/molecules/DisclaimerFooter.tsx`, `mobile/src/ui/molecules/DemoBadge.tsx`, `mobile/tests/ui/DisclaimerFooter.test.tsx`

**Test:**
```tsx
it('renders the standard disclaimer text (ko)', () => {
  const { getByText } = render(<DisclaimerFooter />);
  expect(getByText(/교육·참고용/)).toBeTruthy();
  expect(getByText(/진료 판단은 의료진의 책임/)).toBeTruthy();
});

it('renders insurance variant with HIRA wording', () => {
  const { getByText } = render(<DisclaimerFooter variant="insurance" />);
  expect(getByText(/원무과|심평원/)).toBeTruthy();
});
```

**Implement:** pulls strings from i18next (`disclaimer.card_footer`, `disclaimer.insurance_footer`).

**Commit:** `feat(mobile): add DisclaimerFooter + DemoBadge`

### Task T17: EmptyState + LoadingSkeleton

Standard. **Commit:** `feat(mobile): add EmptyState + LoadingSkeleton`

### Task T18: GuidelineCardDetail + section renderers

**Files:**
- `mobile/src/ui/organisms/GuidelineCardDetail.tsx`
- `mobile/src/ui/organisms/sections/CriteriaList.tsx`
- `mobile/src/ui/organisms/sections/AlgorithmStep.tsx`
- `mobile/src/ui/organisms/sections/DecisionTree.tsx`
- `mobile/src/ui/organisms/sections/DrugList.tsx`
- `mobile/src/ui/organisms/sections/WarningList.tsx`
- `mobile/src/ui/organisms/sections/Note.tsx`
- `mobile/tests/ui/sections.test.tsx`

**Pattern:** discriminated union dispatch.

```tsx
function renderSection(s: CardSection, key: number) {
  switch (s.type) {
    case 'criteria_list': return <CriteriaList key={key} {...s} />;
    case 'algorithm':     return <AlgorithmStep key={key} {...s} />;
    case 'decision_tree': return <DecisionTree key={key} {...s} />;
    case 'drug_list':     return <DrugList key={key} {...s} />;
    case 'warning_list':  return <WarningList key={key} {...s} />;
    case 'note':          return <Note key={key} {...s} />;
  }
}
```

DrugList tap → `router.push(`/insurance/${kdcCode}`)`.

**Test:** render each section type with sample STEMI data, assert visible labels.

**Commit:** `feat(mobile): add card detail organism + 6 section renderers`

### Task T19: InsuranceCardDetail + CopayTable + RenewalWarningBadge (TDD)

**Files:** `mobile/src/ui/organisms/InsuranceCardDetail.tsx`, helpers, `mobile/tests/ui/RenewalWarningBadge.test.tsx`

**Test:**
```tsx
it('shows yellow warning at 90+ days', () => {
  const { getByLabelText } = render(<RenewalWarningBadge days={91} />);
  expect(getByLabelText('warning-90')).toBeTruthy();
});
it('shows red warning at 180+ days', () => {
  const { getByLabelText } = render(<RenewalWarningBadge days={181} />);
  expect(getByLabelText('warning-180')).toBeTruthy();
});
it('renders nothing under 90 days', () => {
  const { queryByLabelText } = render(<RenewalWarningBadge days={89} />);
  expect(queryByLabelText(/warning/)).toBeNull();
});
```

**Commit:** `feat(mobile): add insurance card detail with renewal warning`

### Task T20: ScoreCalculator (Wells)

`mobile/src/ui/organisms/ScoreCalculator.tsx`. RHF + Zod.

**Commit:** `feat(mobile): add Wells DVT score calculator UI`

---

## Phase 3 — Screens & routing

### Task T21: Root layout + providers

`mobile/app/_layout.tsx` wires: SafeAreaProvider → QueryClientProvider → I18nProvider → ThemeProvider (reads settingsStore.theme) → RepoProvider (Local* repos) → Stack.

Includes: `runMigrations()` on mount, `buildSearchIndex()` on mount.

**Commit:** `feat(mobile): wire root layout providers + boot sequence`

### Task T22: Onboarding screen

`mobile/app/onboarding.tsx`. Per DESIGN.md §6.6 wireframe.

Acceptance verified:
- Cannot dismiss (`Stack.Screen options={{ headerShown: false, gestureEnabled: false }}`).
- Saves `onboardingStore.markOnboarded()` + `authStore.signInMock()` with chosen segment.
- Redirect to `/(tabs)`.

**Commit:** `feat(mobile): add onboarding screen with consent + segment`

### Task T23: (tabs) layout + TabBar

`mobile/app/(tabs)/_layout.tsx`. Conditional Learn tab visibility based on `authStore.user?.segment === 'student'`.

**Commit:** `feat(mobile): add tabs layout`

### Task T24: Home

`mobile/app/(tabs)/index.tsx`. Per DESIGN.md §6.1.

**Commit:** `feat(mobile): add Home screen`

### Task T25: Search results

`mobile/app/(tabs)/search.tsx`. Per DESIGN.md §6.4. Writes search_history on result tap.

**Commit:** `feat(mobile): add Search results screen`

### Task T26: Card detail

`mobile/app/cards/[id].tsx`. Per DESIGN.md §6.2.

**Commit:** `feat(mobile): add Card detail screen`

### Task T27: Insurance card

`mobile/app/insurance/[code].tsx`. Per DESIGN.md §6.3.

**Commit:** `feat(mobile): add Insurance card detail screen`

### Task T28: Bookmarks

`mobile/app/(tabs)/bookmarks.tsx`. Reads from `bookmarkRepo.list()`.

**Commit:** `feat(mobile): add Bookmarks screen`

### Task T29: Profile

`mobile/app/(tabs)/profile.tsx`. Theme/lang/font/segment/auth/legal navigation.

**Commit:** `feat(mobile): add Profile screen`

### Task T30: Auth (mock)

`mobile/app/auth.tsx`. Big DEMO banner. Email/password form (validates via Zod, doesn't actually authenticate). "카카오로 시작" / "Apple 로 시작" buttons → mock segment picker → `authStore.signInMock()`.

**Commit:** `feat(mobile): add Auth mock screen`

### Task T31: Legal

`mobile/app/legal/[type].tsx`. Renders Markdown from `policies/*.md`. Loads via require for dev simplicity (or fetch local asset).

**Commit:** `feat(mobile): add Legal screen with markdown render`

### Task T32: Score detail (Wells)

`mobile/app/scores/[code].tsx` + `mobile/app/(tabs)/scores.tsx` (list with Wells active + ghosts).

**Commit:** `feat(mobile): add Score detail (Wells DVT) + score list`

### Task T33: Placeholder routes

Learn, Alerts, Data export — minimal "준비 중" screens with a brief explanation of what'll be there post-exam. **Commit:** `feat(mobile): add placeholder routes`

---

## Phase 4 — Compliance & QA

### Task T34: ESLint custom rule for DisclaimerFooter

**Files:** `mobile/eslint-rules/require-disclaimer-footer.js`, `mobile/.eslintrc.cjs`

Custom rule: in any file matching `app/cards/[id].tsx`, `app/insurance/[code].tsx`, `app/scores/[code].tsx`, AST must include an import of `DisclaimerFooter`.

**Test:** intentionally remove the import locally, run `npm run lint`, expect error.

**Commit:** `feat(mobile): add ESLint rule for disclaimer footer compliance`

### Task T35: Snapshot tests for F120 / F121

**Files:** `mobile/tests/compliance/F120.test.tsx`, `mobile/tests/compliance/F121.test.tsx`

```tsx
it.each(['card_stemi_dx', 'card_stemi_initial_tx', 'card_stemi_reperfusion'])('card detail %s contains disclaimer', async (id) => {
  const { findByText } = render(<CardDetailScreen id={id} />);
  expect(await findByText(/교육·참고용/)).toBeTruthy();
});

it.each(['KDC_ASA', 'EDI_M6571'])('insurance %s contains HIRA disclaimer', async (code) => {
  const { findByText } = render(<InsuranceScreen code={code} />);
  expect(await findByText(/원무과|심평원/)).toBeTruthy();
});

it('Wells score contains disclaimer', async () => {
  const { findByText } = render(<ScoreScreen code="wells-dvt" />);
  expect(await findByText(/교육·참고용/)).toBeTruthy();
});

it('legal screens render', async () => {
  const { findByText } = render(<LegalScreen type="privacy" />);
  expect(await findByText(/개인정보/)).toBeTruthy();
});
```

**Commit:** `test(mobile): add F120/F121 compliance snapshot suite`

### Task T36: Integration tests

**Files:** `mobile/tests/integration/*.test.tsx`

- Onboarding gate: no onboardedAt → /onboarding rendered, after markOnboarded → /(tabs) rendered.
- Search→Card flow: render search, type "STEMI", click first result → card detail rendered.
- Card→Insurance cross-link: render card detail with drug_list, click DrugChip → /insurance/[code] rendered.
- Bookmark toggle: tap 🔖 → repo.isBookmarked() returns true → store reflects.

**Commit:** `test(mobile): add integration test suite`

### Task T37: Manual iOS Sim verification + smoke checklist

**Files:** `docs/qa/2026-04-26-first-slice-smoke-checklist.md`

Checklist:
1. Boot → onboarding renders, can't dismiss
2. Agree → home renders with greeting + segment
3. Tap search bar → search input focuses
4. Type "흉통" → 5+ results appear
5. Tap first result → card detail renders with rec badge + disclaimer footer
6. Tap drug name (Aspirin) → insurance card renders with copay table
7. Tap 🔖 on card detail → bookmark toggle (visible on /bookmarks tab)
8. Bottom tab → Scores → Wells DVT → tick 3 items → result shows "high (53%)"
9. Profile → toggle to English → all UI text switches
10. Profile → toggle light theme → colors invert
11. Force-close app → reopen → onboarding does not appear (state persisted)

Run on iOS Simulator (iPhone 15 Pro, iOS 17+). Screenshot each step into `docs/qa/2026-04-26-screenshots/`.

**Commit:** `docs: add first-slice smoke checklist`

---

## Phase 5 — Backend stub (lightweight)

### Task T38: FastAPI scaffold + /health

**Files:** `backend/main.py`, `backend/requirements.txt`, `backend/.env.example`, `backend/README.md`

`scripts/setup.sh` step 7 already encodes this. Just run that block, or transcribe directly.

```python
# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="GuideOne API", version="0.1.0")

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.get("/api/v1/health")
async def health():
    return {"status": "ok", "version": "0.1.0", "phase": "scaffold"}
```

Verify: `uvicorn main:app --reload` → `curl localhost:8000/api/v1/health` returns ok.

**Commit:** `feat(backend): add FastAPI scaffold with /health`

---

## Acceptance criteria → features.json passing flips

After T37 passes, update `features.json` (orchestrator does this in real Atelier flow; for this slice, do manually):

| Feature | Slice status | Reason |
|---|---|---|
| F004 (onboarding consent) | ✅ pass | full screen + persist |
| F005 (segment change) | ✅ pass | profile → segment picker |
| F010 (Korean search) | ✅ pass | minisearch + synonym dict, p95 well under 500ms locally |
| F011 (English search) | ✅ pass | synonym dict cross-lingual |
| F012 (filters) | ⚠️ partial | doc_type filter only (society/year stub) |
| F013 (recent search) | ✅ pass | local SQLite |
| F020 (card detail) | ✅ pass | 5 STEMI cards |
| F021 (lang toggle) | ✅ pass | i18next + body_ko/body_en |
| F022 (drug→insurance) | ✅ pass | DrugChip cross-link |
| F023 (score cross-link) | ✅ pass | Wells linked from STEMI |
| F040 (drug insurance card) | ✅ pass | 4 drug cards seed |
| F041 (procedure insurance) | ✅ pass | PCI seed |
| F042 (90/180 warning) | ✅ pass | RenewalWarningBadge |
| F050 (bookmark add/remove) | ✅ pass | local SQLite optimistic |
| F051 (bookmarks list) | ✅ pass | tab |
| F060 (offline) | ✅ pass | local-only |
| F100 (lang toggle) | ✅ pass | profile |
| F101 (theme toggle) | ✅ pass | profile |
| F102 (font scale) | ✅ pass | profile slider |
| F120 (footer always) | ✅ pass | ESLint + snapshot guards |
| F121 (legal access) | ✅ pass | legal screens |
| F001/F002/F003 (real auth) | ❌ unchanged | mock only — needs Supabase post-exam |
| F031 (30 scores) | ⚠️ partial | Wells DVT only |
| F060 nightly sync, F070 bot, F080 alerts, F090/F091 learn, F110/F111 PIPA flows | ❌ unchanged | post-exam |

---

## Out-of-scope reminders (revisit post-exam)

- Real auth (Supabase, Kakao, Apple SSO)
- AI features (Claude flashcards, embedding search)
- Kakao bot webhook
- Push/email alerts
- Anki export
- Data export/delete (PIPA)
- Maestro/Detox E2E
- EAS Build for TestFlight / Play Internal
- Sentry actual integration (currently mock)
- Synonym dict expansion to other guidelines
- 29 more clinical scores

---

## Execution Handoff

**Plan complete and saved to** `docs/plans/2026-04-26-first-slice-stemi-vertical-plan.md`.

**Two execution options:**

1. **Subagent-Driven (this session)** — I dispatch a fresh subagent per task, review between tasks. Fast iteration, full control. Best when each task can be self-contained with the plan.

2. **Parallel Session (separate)** — open a new Claude Code session in the worktree. Use `superpowers:executing-plans` to batch-execute with checkpoints. Best when you want to leave a long-running build.

**My recommendation: Subagent-driven for Phase 0–1 (foundation, where context shifts are fast and code review valuable), then switch to parallel session for Phase 2–3 (more mechanical screen wiring).**
