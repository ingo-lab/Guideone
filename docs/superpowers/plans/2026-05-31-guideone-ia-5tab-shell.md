# GuideOne IA 재설계 — Plan 2: 5-Tab Shell (route-preserving) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development. Checkbox (`- [ ]`) steps.

**Goal:** 바텀바를 **정확히 5탭**(홈·병동·레퍼런스·도구·내정보)으로 재구성한다. 라우트는 하나도 삭제하지 않고(=route-preserving), 기존 화면은 push 로 계속 도달 가능. 탭바 구성만 바뀐다.

**Architecture:** 두 단계. (1) **데이터**: `roleFeatureGates` 의 segment별 `tabManifest` 를 5개로 축소 + 기존 라우트를 titleKey 로 재라벨(`guidelines→레퍼런스`, `rounds→병동`, 숨김 `cards→도구`, `profile→내정보`). `TabName` 에 `'cards'` 추가. i18n 4키 추가. (2) **와이어링**: `_layout.tsx` 의 `cards` 탭을 manifest-driven 으로 전환(현재 `href:null` 하드코딩). `tabHref` 가 manifest 에 없는 탭(community/explore/insurance/learn/그 외)을 자동으로 `href:null` 처리하므로 5탭만 노출되고 라우트는 보존된다.

**Tech Stack:** TypeScript strict · jest-expo · expo-router Tabs. 기존 메커니즘 재사용(`manifestMap`/`tabTitle`/`tabHref` in `_layout.tsx`).

## 5탭 매핑 결정 (확정, spec §4.2 기반)

| segment | slot0 | slot1 | slot2 | slot3 | slot4 |
|---|---|---|---|---|---|
| intern·r1~r4 (DEFAULT) | home(홈) | rounds(병동) | guidelines(레퍼런스) | cards(도구) | profile(내정보) |
| student | home(홈) | notes(학습) | guidelines(레퍼런스) | cards(도구) | profile(내정보) |
| fellow | home(홈) | rounds(병동) | guidelines(레퍼런스) | cards(도구) | profile(내정보) |
| attending | home(홈) | teach(교육) | guidelines(레퍼런스) | cards(도구) | profile(내정보) |
| researcher | home(홈) | research(연구) | guidelines(레퍼런스) | notes(노트) | profile(내정보) |
| private | home(홈) | opd(외래) | guidelines(레퍼런스) | cards(도구) | profile(내정보) |

고정 앵커 home@0 / profile@4 (모든 segment 불변). 소프트 앵커 guidelines(레퍼런스) 항상 존재. 가운데가 역할 가변.

## File Structure

| 파일 | 변경 |
|---|---|
| `mobile/src/data/roleFeatureGates.ts` | `TabName` 에 `'cards'` 추가 · 6 manifest 상수를 위 5탭으로 재작성 |
| `mobile/src/i18n/strings.ts` | `tab.reference`/`tab.ward`/`tab.tools`/`tab.myinfo` 4키 추가(ko/en) |
| `mobile/src/data/__tests__/fiveTabManifest.test.ts` (Create) | 5탭·앵커·소프트앵커·중복없음·relabel 가드 |
| `mobile/app/(tabs)/_layout.tsx` | `cards` 탭을 manifest-driven(title+href)으로 전환 |

---

### Task 1: 5-tab manifest 데이터 + i18n + TabName 'cards' (TDD)

**Files:**
- Modify: `mobile/src/data/roleFeatureGates.ts`
- Modify: `mobile/src/i18n/strings.ts`
- Create: `mobile/src/data/__tests__/fiveTabManifest.test.ts`

- [ ] **Step 1: Write the failing test** at `mobile/src/data/__tests__/fiveTabManifest.test.ts`:

```typescript
/**
 * 5-tab shell — segment 별 bottom-bar manifest 가드.
 *   - 정확히 5탭 · 고정앵커 home@0/profile@4 · 소프트앵커 guidelines · 중복 0 · profile=내정보.
 */
import { getRoleFeatureGate, DEFAULT_TAB_MANIFEST } from '../roleFeatureGates';
import { ALL_SEGMENTS } from '@/stores/auth';

const manifestFor = (seg: (typeof ALL_SEGMENTS)[number]) =>
  getRoleFeatureGate(seg).tabManifest ?? DEFAULT_TAB_MANIFEST;

describe('5-tab manifest', () => {
  it('모든 segment 가 정확히 5탭', () => {
    for (const seg of ALL_SEGMENTS) expect(manifestFor(seg)).toHaveLength(5);
  });

  it('고정 앵커: slot0=home, slot4=profile', () => {
    for (const seg of ALL_SEGMENTS) {
      const m = manifestFor(seg);
      expect(m[0].name).toBe('home');
      expect(m[4].name).toBe('profile');
    }
  });

  it('소프트 앵커 guidelines(레퍼런스) 가 모든 segment 에 존재', () => {
    for (const seg of ALL_SEGMENTS) {
      expect(manifestFor(seg).some((s) => s.name === 'guidelines')).toBe(true);
    }
  });

  it('탭 이름 중복 없음', () => {
    for (const seg of ALL_SEGMENTS) {
      const names = manifestFor(seg).map((s) => s.name);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it('profile 는 내정보(titleKey tab.myinfo) 로 relabel', () => {
    for (const seg of ALL_SEGMENTS) {
      const p = manifestFor(seg).find((s) => s.name === 'profile');
      expect(p?.titleKey).toBe('tab.myinfo');
    }
  });

  it('guidelines 는 레퍼런스(titleKey tab.reference) 로 relabel', () => {
    for (const seg of ALL_SEGMENTS) {
      const g = manifestFor(seg).find((s) => s.name === 'guidelines');
      expect(g?.titleKey).toBe('tab.reference');
    }
  });
});
```

- [ ] **Step 2: Run to verify fail:** `cd mobile && npx jest src/data/__tests__/fiveTabManifest.test.ts` → FAIL (manifests still 6–7 tabs / no relabels).

- [ ] **Step 3a: Add `'cards'` to `TabName`** in `mobile/src/data/roleFeatureGates.ts` (the union near line 81):
```typescript
export type TabName =
  | 'home'
  | 'guidelines'
  | 'notes'
  | 'community'
  | 'explore'
  | 'rounds'
  | 'profile'
  | 'research'
  | 'teach'
  | 'opd'
  | 'cards';
```

- [ ] **Step 3b: Replace the 6 manifest constants** (`DEFAULT_TAB_MANIFEST`, `STUDENT_TAB_MANIFEST`, `FELLOW_TAB_MANIFEST`, `ATTENDING_TAB_MANIFEST`, `RESEARCHER_TAB_MANIFEST`, `PRIVATE_TAB_MANIFEST`) in `roleFeatureGates.ts` with these exact 5-tab versions (keep `export` on DEFAULT, keep the others as module-local `const`; keep their existing JSDoc comments above each):

```typescript
export const DEFAULT_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'rounds', titleKey: 'tab.ward' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'cards', titleKey: 'tab.tools' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

const STUDENT_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'notes', titleKey: 'tab.notes.student' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'cards', titleKey: 'tab.tools' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

const FELLOW_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'rounds', titleKey: 'tab.ward' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'cards', titleKey: 'tab.tools' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

const ATTENDING_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'teach' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'cards', titleKey: 'tab.tools' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

const RESEARCHER_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'research' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'notes' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

const PRIVATE_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'opd' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'cards', titleKey: 'tab.tools' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;
```

- [ ] **Step 3c: Add 4 i18n keys** to `mobile/src/i18n/strings.ts` (near the other `'tab.*'` entries, match the existing `{ ko, en }` format):
```typescript
  'tab.reference': { ko: '레퍼런스', en: 'Reference' },
  'tab.ward': { ko: '병동', en: 'Ward' },
  'tab.tools': { ko: '도구', en: 'Tools' },
  'tab.myinfo': { ko: '내정보', en: 'My info' },
```

- [ ] **Step 4: Run new test + the FULL suite (catch regressions):**
```
cd mobile && npx jest src/data/__tests__/fiveTabManifest.test.ts
cd mobile && npx tsc --noEmit
cd mobile && npm test --silent 2>&1 | tail -15
```
Expected: new test PASS (6); tsc 0 errors; **full suite still green**. If any pre-existing test fails because it asserted a now-hidden tab (community/explore) or a 6–7 tab manifest, report the failing test path(s) as DONE_WITH_CONCERNS — do NOT weaken acceptance; surface them for the controller.

- [ ] **Step 5: Commit:**
```
git add mobile/src/data/roleFeatureGates.ts mobile/src/i18n/strings.ts mobile/src/data/__tests__/fiveTabManifest.test.ts
git commit -m "feat(round-207): 5-tab manifest data + i18n relabels (route-preserving)"
```

---

### Task 2: `_layout.tsx` 와이어링 — cards 탭 manifest-driven

**Files:**
- Modify: `mobile/app/(tabs)/_layout.tsx`

- [ ] **Step 1: Make the `cards` Tabs.Screen manifest-driven.** Currently (lines ~176–185) it is hardcoded `title: L.cards, href: null`. Replace that `<Tabs.Screen name="cards" ...>` block with:
```tsx
      <Tabs.Screen
        name="cards"
        options={{
          title: tabTitle('cards', 'tab.cards'),
          href: tabHref('cards', '/(tabs)/cards'),
          tabBarIcon: ({ color, focused }) => (
            <Stethoscope size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
```

- [ ] **Step 2: Drop the now-unused `cards` entry from the static `L` object** (lines ~71–75). Change:
```tsx
  const L = {
    cards: t(lang, 'tab.cards'),
    insurance: t(lang, 'tab.insurance'),
    learn: t(lang, 'tab.learn'),
  };
```
to:
```tsx
  const L = {
    insurance: t(lang, 'tab.insurance'),
    learn: t(lang, 'tab.learn'),
  };
```
(insurance/learn remain hidden static tabs; cards is now manifest-driven.)

- [ ] **Step 3: Verify nothing else references `L.cards`.** Run `grep -n "L.cards" "mobile/app/(tabs)/_layout.tsx"` → expect no matches. If any remain, fix them to `tabTitle('cards','tab.cards')`.

- [ ] **Step 4: Typecheck + full suite:**
```
cd mobile && npx tsc --noEmit
cd mobile && npm test --silent 2>&1 | tail -15
```
Expected: tsc 0 errors; full suite green. Report any regression (e.g. a test/e2e that taps 발견/커뮤니티 tab now hidden) as DONE_WITH_CONCERNS with the test path — do not weaken it.

- [ ] **Step 5: Commit:**
```
git add "mobile/app/(tabs)/_layout.tsx"
git commit -m "feat(round-207): wire _layout cards tab to 5-tab manifest (도구)"
```

---

## Self-Review (작성자 체크)

**1. Spec coverage:** spec §4.1(고정앵커+역할가변)·§4.2(역할×탭 매트릭스)·§6(라우트 보존 재배치) 구현. WayfinderHome/MetricStrip(Plan 3)·ReferenceHub 내용(Plan 4)·ToolBuilder 내용(Plan 6)은 **탭 콘텐츠**라 후속 — 이 Plan 은 *셸*(탭 구성)만.

**2. Placeholder scan:** 모든 코드 구체. 전체 매핑 6 segment × 5탭 명시.

**3. Type consistency:** `TabName` 에 `'cards'` 추가 → 모든 manifest 의 `name` 이 union 에 속함. `_layout` 의 `tabTitle`/`tabHref` 시그니처 불변(기존 함수 재사용). i18n 키 4개 추가 → titleKey 참조 해소.

**4. Route-preserving 보증:** 어떤 `Tabs.Screen` 도 제거하지 않음 — manifest 에서 빠진 탭은 `tabHref` 가 `null` 반환(바에서만 숨김), 화면 파일·라우트는 그대로 push 가능. community/explore/insurance/learn = 의도적 바 제외(spec §6: 발견/내정보로 흡수).

**5. 회귀 리스크:** manifest 참조 테스트 0개(grep 확인). 잔여 리스크 = 6–7탭/숨긴탭 가정한 render·e2e 테스트 → Task 1/2 Step 4 의 `npm test` full-suite 게이트로 포착, DONE_WITH_CONCERNS 로 surface(약화 금지).

**6. Plan 1 인계 minor 흡수(부분):** 화면이 NextStep 렌더 시 매트릭스 라벨 사용 / 인계 어휘 통일은 **Plan 3** 에서(화면 단). 이 Plan 은 탭 라벨만 다룸.

## Execution
subagent-driven. Task 1(데이터·저위험) 먼저 → full-suite green 확인 → Task 2(_layout). 회귀 시 중단·보고.
