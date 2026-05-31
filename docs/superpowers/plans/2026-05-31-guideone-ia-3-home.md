# GuideOne IA 재설계 — Plan 3: WayfinderHome (MetricStrip + NextStepRail) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development. Checkbox (`- [ ]`) steps.

**Goal:** 홈 화면을 확정 B×A×E 디자인 방향으로 끌어올린다 — 상단 **MetricStrip**(한눈 요약, E) + **NextStepRail**(다음 한 걸음, Plan 1 엔진, B) + 기존 **MyTubesSection**(당신을 위한 동선, E) 을 **추가식(additive)** 으로 홈에 통합. 기존 섹션은 보존.

**Architecture:** 새 프레젠테이션 컴포넌트 `MetricStrip`(props-driven, 순수) + 새 컨테이너 `NextStepRail`(Plan 1 의 `resolveContext`+`nextStepsFor` 로 "다음 한 걸음" 카드 렌더) + 기존 `MyTubesSection` 재사용. 홈(`app/(tabs)/index.tsx`)은 이 셋을 검색창 아래·빠른진입 위에 삽입. PHI 0: MetricStrip 값은 환자 데이터가 아니라 *로컬 사용 지표/데모*(props) 만.

**Tech Stack:** TS strict · jest-expo · `@testing-library/react-native` · NativeWind. 재사용: `@/lib/clinicalContext`(resolveContext), `@/lib/nextSteps`(nextStepsFor), `@/data/nextStepMatrix`(NextStep), `@/ui/molecules/MyTubesSection`, `@/ui/atoms/Eyebrow`, `@/theme/tokens`, `@/stores/auth`(segment).

## File Structure

| 파일 | 변경 |
|---|---|
| `mobile/src/ui/molecules/MetricStrip.tsx` (Create) | 프레젠테이션 메트릭 카드 row |
| `mobile/src/ui/molecules/__tests__/MetricStrip.test.tsx` (Create) | 렌더/빈배열/개수 |
| `mobile/src/ui/molecules/NextStepRail.tsx` (Create) | resolveContext+nextStepsFor → NextStep 카드 |
| `mobile/src/ui/molecules/__tests__/NextStepRail.test.tsx` (Create) | 맥락→스텝 렌더·탭 네비 |
| `mobile/app/(tabs)/index.tsx` (Modify) | 검색창 아래에 MetricStrip+NextStepRail+MyTubesSection 추가식 삽입 |

---

### Task 1: MetricStrip (presentation molecule, TDD)

**Files:** Create `mobile/src/ui/molecules/MetricStrip.tsx` + `mobile/src/ui/molecules/__tests__/MetricStrip.test.tsx`

- [ ] **Step 1: Write failing test** `MetricStrip.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { MetricStrip, type Metric } from '../MetricStrip';

const items: Metric[] = [
  { label: '내 관', value: '3' },
  { label: '최근 본', value: '12' },
  { label: '즐겨찾기', value: '8', tone: 'accent' },
];

describe('MetricStrip', () => {
  it('각 메트릭의 값과 라벨을 렌더한다', () => {
    render(<MetricStrip items={items} />);
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.getByText('내 관')).toBeTruthy();
    expect(screen.getByText('즐겨찾기')).toBeTruthy();
  });

  it('빈 배열이면 아무것도 렌더하지 않는다(null)', () => {
    const { toJSON } = render(<MetricStrip items={[]} />);
    expect(toJSON()).toBeNull();
  });

  it('최대 3개까지만 렌더한다', () => {
    const four: Metric[] = [...items, { label: '추가', value: '99' }];
    render(<MetricStrip items={four} />);
    expect(screen.queryByText('99')).toBeNull();
  });
});
```

- [ ] **Step 2: Run → FAIL:** `cd mobile && npx jest src/ui/molecules/__tests__/MetricStrip.test.tsx`

- [ ] **Step 3: Implement** `MetricStrip.tsx`:
```tsx
/**
 * MetricStrip — 한눈 요약 메트릭 카드 row (E, Apple Health式).
 * 순수 프레젠테이션. 값은 호출자가 주입(PHI 0 — 로컬 지표/데모만). 최대 3개.
 */
import { Text, View } from 'react-native';
import { tokens } from '@/theme/tokens';

export type MetricTone = 'brand' | 'accent' | 'warn' | 'info';

export interface Metric {
  label: string;
  value: string;
  tone?: MetricTone;
}

const TONE_COLOR: Record<MetricTone, string> = {
  brand: tokens.brand[500],
  accent: tokens.accent[500],
  warn: tokens.semantic.warning,
  info: tokens.rec.levelA,
};

export interface MetricStripProps {
  items: Metric[];
  testID?: string;
}

export function MetricStrip({ items, testID }: MetricStripProps) {
  if (items.length === 0) return null;
  const shown = items.slice(0, 3);
  return (
    <View className="flex-row gap-2" testID={testID}>
      {shown.map((m, i) => (
        <View
          key={`${m.label}-${i}`}
          className="flex-1 bg-bg-primary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-2 py-3 items-center"
        >
          <Text
            className="font-mono font-bold text-base"
            style={{ color: TONE_COLOR[m.tone ?? 'brand'] }}
          >
            {m.value}
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold mt-1">
            {m.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
```
> 디자인 노트: 목업의 SVG 링은 후속 폴리시. 이 단계는 값+라벨+tone 강조의 깔끔한 메트릭 카드(테스트 가능).

- [ ] **Step 4: Run → PASS + tsc:** `cd mobile && npx jest src/ui/molecules/__tests__/MetricStrip.test.tsx && npx tsc --noEmit`

- [ ] **Step 5: Commit:**
```
git add mobile/src/ui/molecules/MetricStrip.tsx mobile/src/ui/molecules/__tests__/MetricStrip.test.tsx
git commit -m "feat(round-207): add MetricStrip molecule (한눈 메트릭)"
```

---

### Task 2: NextStepRail (container molecule, TDD)

**Files:** Create `mobile/src/ui/molecules/NextStepRail.tsx` + `mobile/src/ui/molecules/__tests__/NextStepRail.test.tsx`

- [ ] **Step 1: Write failing test** `NextStepRail.test.tsx`:
```tsx
const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { NextStepRail } from '../NextStepRail';

beforeEach(() => mockPush.mockClear());

describe('NextStepRail', () => {
  it('r2 야간(oncall)이면 당직 다음 걸음 라벨들을 렌더한다', () => {
    render(<NextStepRail segment="r2" now={new Date('2026-05-30T22:00:00+09:00')} />);
    expect(screen.getByText('당직 모드')).toBeTruthy();
    expect(screen.getByText('경험적 항생제 참고')).toBeTruthy();
  });

  it('스텝을 누르면 해당 라우트로 push 한다', () => {
    render(<NextStepRail segment="r2" now={new Date('2026-05-30T22:00:00+09:00')} />);
    fireEvent.press(screen.getByText('당직 모드'));
    expect(mockPush).toHaveBeenCalledWith('/cards/night-mode');
  });

  it('segment 가 null 이면 아무것도 렌더하지 않는다', () => {
    const { toJSON } = render(<NextStepRail segment={null} now={new Date()} />);
    expect(toJSON()).toBeNull();
  });
});
```

- [ ] **Step 2: Run → FAIL.**

- [ ] **Step 3: Implement** `NextStepRail.tsx`:
```tsx
/**
 * NextStepRail — "다음 한 걸음" (Wayfinder, B). Plan 1 엔진 wiring.
 * resolveContext(segment, now) → nextStepsFor → NextStep 카드. 탭하면 라우트 push.
 */
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Segment } from '@/stores/auth';
import { resolveContext } from '@/lib/clinicalContext';
import { nextStepsFor } from '@/lib/nextSteps';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

export interface NextStepRailProps {
  segment: Segment | null;
  now: Date;
  /** manual 맥락 칩(있으면 우선). */
  manual?: Parameters<typeof resolveContext>[0]['manual'];
  testID?: string;
}

export function NextStepRail({ segment, now, manual, testID }: NextStepRailProps) {
  const router = useRouter();
  const steps = useMemo(() => {
    if (!segment) return [];
    const ctx = resolveContext({ segment, now, manual });
    return nextStepsFor(segment, ctx.mode);
  }, [segment, now, manual]);

  if (!segment || steps.length === 0) return null;

  return (
    <View testID={testID}>
      <Eyebrow>다음 한 걸음</Eyebrow>
      <View className="gap-2">
        {steps.map((s) => (
          <Pressable
            key={s.key}
            onPress={() => router.push(s.key as never)}
            accessibilityRole="button"
            className="flex-row items-center justify-between bg-bg-primary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-4 py-3"
          >
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
              {s.label}
            </Text>
            {s.hint ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">{s.hint}</Text>
            ) : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

- [ ] **Step 4: Run → PASS + tsc.** `cd mobile && npx jest src/ui/molecules/__tests__/NextStepRail.test.tsx && npx tsc --noEmit`
> If `router.push(s.key as never)` triggers a TS or lint issue, mirror the existing cast pattern used in `MyTubesSection.tsx` for `router.push`.

- [ ] **Step 5: Commit:**
```
git add mobile/src/ui/molecules/NextStepRail.tsx mobile/src/ui/molecules/__tests__/NextStepRail.test.tsx
git commit -m "feat(round-207): add NextStepRail (다음 한 걸음, Plan 1 엔진 wiring)"
```

---

### Task 3: 홈 통합 (additive, full-suite gate)

**Files:** Modify `mobile/app/(tabs)/index.tsx`

- [ ] **Step 1: Read `mobile/app/(tabs)/index.tsx` fully** to find: the segment source (`useAuthStore`), the search input block, the `<Eyebrow>{t(lang,'home.section.quick')}</Eyebrow>` ("빠른 진입") block (~line 401), and the bottom stats section (~line 660, `home.stats.*`).

- [ ] **Step 2: Insert the new blocks** between the search input and the "빠른 진입" Eyebrow (additive — do NOT remove the existing quick/continue/calc/peer sections). Add imports at top (`MetricStrip` + `type Metric`, `NextStepRail`, `MyTubesSection`). Insert JSX like:
```tsx
        {/* B×A×E 홈 상단 — 한눈 메트릭 + 다음 한 걸음 + 당신을 위한 동선 */}
        <View className="px-5 mt-4">
          <MetricStrip items={homeMetrics} testID="home-metrics" />
        </View>
        <View className="px-5 mt-5">
          <NextStepRail segment={segment} now={new Date()} testID="home-nextstep" />
        </View>
        <View className="px-5 mt-2">
          <MyTubesSection />
        </View>
```
where `homeMetrics: Metric[]` is built from REAL local values already present in this file (e.g. the recent-views / bookmarks / scores counts that feed the bottom stats section). Reuse the same source variables. Do NOT fabricate patient counts (PHI 0). If those counts are static demo numbers in the current file, reuse them; keep labels noun-form. `segment` = the existing `useAuthStore((s) => s.user?.segment ?? null)` value already in this component (or add that selector if absent).

- [ ] **Step 3: Avoid duplication** — if the bottom stats block shows the exact same numbers now in MetricStrip, remove the bottom block; otherwise leave it (additive-first). Note your choice in the report.

- [ ] **Step 4: Verify (tsc + FULL suite):**
```
cd mobile && npx tsc --noEmit
cd mobile && npm test --silent 2>&1 | tail -20
```
tsc 0 errors. Full suite green. Any NEW failure: if a snapshot legitimately changed due to additive content, update the snapshot; if a behavioral assertion broke, report DONE_WITH_CONCERNS with the path. Do not weaken behavioral tests.

- [ ] **Step 5: Commit:**
```
git add "mobile/app/(tabs)/index.tsx"
git commit -m "feat(round-207): wire MetricStrip + NextStepRail + MyTubes into home (B×A×E)"
```

---

## Self-Review

**1. Spec coverage:** §5 MetricStrip·NextStepRail(=다음 걸음)·WayfinderHome(홈 통합)·PersonalizedRail(=기존 MyTubesSection 재사용). ReferenceHub(Plan 4)·ToolBuilder(Plan 6) 별도.

**2. Placeholder scan:** 컴포넌트 코드 완비. Task 3 는 additive 앵커 명시(검색창↔빠른진입 사이) + 데이터는 기존 stats 변수 재사용(PHI 0).

**3. Type consistency:** `Metric`(Task1) ↔ MetricStrip props ↔ 홈의 `homeMetrics`. `NextStepRail` 은 Plan 1 의 `resolveContext`/`nextStepsFor`/`NextStep` 시그니처 사용(검증됨). `Segment` from `@/stores/auth`.

**4. 회귀:** 홈은 고테스트 영역 → Task 3 의 full-suite 게이트가 유일 안전망. additive 우선(기존 섹션 보존)으로 blast radius 최소화. 스냅샷 변경은 정당(콘텐츠 추가) 시 갱신, 행동 테스트는 약화 금지.

**5. 디자인 폴리시 후속:** MetricStrip SVG 링 / NextStepRail 카드 디테일은 시각 폴리시 라운드에서. 이 Plan 은 구조·데이터 연결.

## Execution
subagent-driven. Task1·2(신규 컴포넌트, 저위험) → Task3(홈 additive, full-suite 게이트). 회귀 광범위 시 중단·보고.
