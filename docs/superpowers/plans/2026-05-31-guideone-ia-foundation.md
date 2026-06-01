# GuideOne IA 재설계 — Plan 1: Foundation (ContextResolver + NextStepMatrix) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 역할(segment)·맥락(당직/회진/외래/공부/연구)으로 "다음 한 걸음[]"을 돌려주는 순수 로직 엔진(ContextResolver + NextStepMatrix + 셀렉터)을 UI/네비게이션 변경 0으로 구축한다.

**Architecture:** 세 순수 TS 모듈. (1) `clinicalContext.ts` = 시간·동선·수동칩 → `Context`. (2) `nextStepMatrix.ts` = `segment × mode → NextStep[]` 데이터(본문 0byte·행위동사 0). (3) `nextSteps.ts` = 둘을 합치는 셀렉터. 입력은 기존 `Segment`(auth) + `TubeStep`(myTubes) 재사용. 출력은 화면이 그대로 렌더할 `NextStep[]`. 이 Plan은 가장 위험한 "안내판이 엉뚱해지는" 가정(spec §10 높음)을 코드·UI 흔들림 없이 먼저 검증한다.

**Tech Stack:** TypeScript strict · jest-expo · `@testing-library/react-native`(이 Plan은 순수 로직이라 RTL 불요) · 기존 모듈 재사용(`src/stores/auth.ts`의 `Segment`, `src/lib/myTubes.ts`의 `TubeStep`, `src/lib/routeLabels.ts`의 `labelForRoute`).

---

## 사전 조건 (코드 0줄 — spec §9-1, 별도 트랙)

> **이 Plan의 코드 진입 전 권장 게이트(차단 아님, 병행 가능):** 전공의 5명에게 "당직 막 시작, 다음에 뭘 보겠나?" 자유응답 → §9-1의 NextStepMatrix 상위 4개와 겹침 70%+ 확인. 미달이면 Task 2의 매트릭스 데이터를 재큐레이션. 이 Plan의 구조/셀렉터는 데이터가 바뀌어도 그대로 유효하므로 코드는 진행 가능.

## File Structure

| 파일 | 책임 |
|---|---|
| `mobile/src/lib/clinicalContext.ts` (Create) | `ContextMode`/`Context` 타입 + `resolveContext()` 순수 추론 |
| `mobile/src/lib/__tests__/clinicalContext.test.ts` (Create) | resolveContext 결정성·경계 테스트 |
| `mobile/src/data/nextStepMatrix.ts` (Create) | `NextStep` 타입 + `NEXT_STEP_MATRIX` + `DEFAULT_NEXT_STEPS` 데이터 |
| `mobile/src/data/__tests__/nextStepMatrix.test.ts` (Create) | 매트릭스 형태 + **F250 행위동사 0 스캔** + 라우트 형식 |
| `mobile/src/lib/nextSteps.ts` (Create) | `nextStepsFor()` 셀렉터(context+matrix 결합, 상한) |
| `mobile/src/lib/__tests__/nextSteps.test.ts` (Create) | 셀렉터 fallback·상한·정렬 테스트 |

모두 신규 파일 — 기존 코드 수정 0(이 Plan 한정, Task 4 의 조건부 routeLabels 추가 제외). 네비게이션·화면은 Plan 2+에서.

---

### Task 1: ContextResolver (`clinicalContext.ts`)

**Files:**
- Create: `mobile/src/lib/clinicalContext.ts`
- Test: `mobile/src/lib/__tests__/clinicalContext.test.ts`

- [ ] **Step 1: Write the failing test**

`mobile/src/lib/__tests__/clinicalContext.test.ts`:

```typescript
/**
 * clinicalContext.ts — 맥락 추론 순수 로직 테스트.
 * 시간은 항상 인자 주입(결정성). 추측은 프리셀렉트만 — 확신은 source 로 구분.
 */
import { resolveContext, type ContextMode } from '../clinicalContext';

const at = (iso: string) => new Date(iso);

describe('resolveContext — 수동 칩 우선', () => {
  it('manual 이 있으면 그대로, source=manual, confidence=1', () => {
    const c = resolveContext({ segment: 'r2', now: at('2026-05-30T14:00:00+09:00'), manual: 'study' });
    expect(c.mode).toBe<ContextMode>('study');
    expect(c.source).toBe('manual');
    expect(c.confidence).toBe(1);
  });
});

describe('resolveContext — 임상직 시간대 추론', () => {
  it('야간(22시)·임상직 → oncall', () => {
    const c = resolveContext({ segment: 'r2', now: at('2026-05-30T22:00:00+09:00') });
    expect(c.mode).toBe('oncall');
    expect(c.source).toBe('time');
  });

  it('아침(08시)·임상직 → rounds', () => {
    expect(resolveContext({ segment: 'intern', now: at('2026-05-30T08:00:00+09:00') }).mode).toBe('rounds');
  });

  it('낮(14시)·임상직 → opd', () => {
    expect(resolveContext({ segment: 'attending', now: at('2026-05-30T14:00:00+09:00') }).mode).toBe('opd');
  });
});

describe('resolveContext — 역할 우선 규칙', () => {
  it('연구자는 시간 무관 research', () => {
    expect(resolveContext({ segment: 'researcher', now: at('2026-05-30T22:00:00+09:00') }).mode).toBe('research');
  });

  it('학생은 임상 야간이어도 study', () => {
    expect(resolveContext({ segment: 'student', now: at('2026-05-30T22:00:00+09:00') }).mode).toBe('study');
  });

  it('확신 없는 추론은 confidence < 1', () => {
    expect(resolveContext({ segment: 'r2', now: at('2026-05-30T22:00:00+09:00') }).confidence).toBeLessThan(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile && npx jest src/lib/__tests__/clinicalContext.test.ts`
Expected: FAIL — "Cannot find module '../clinicalContext'".

- [ ] **Step 3: Write minimal implementation**

`mobile/src/lib/clinicalContext.ts`:

```typescript
/**
 * clinicalContext.ts — 시간·요일·동선·수동 칩 → 현재 임상 맥락(Context).
 *
 * 원칙(spec §5 ContextResolver):
 *   - 추측은 프리셀렉트만. 확신(manual)과 추론(time/default)을 source 로 구분.
 *   - PHI 0: 환자 데이터 미사용. 시간·역할만.
 *   - 순수 함수: 시간은 인자 주입(테스트 결정성).
 */
import type { Segment } from '@/stores/auth';

export type ContextMode = 'oncall' | 'rounds' | 'opd' | 'study' | 'research';

export interface Context {
  mode: ContextMode;
  source: 'manual' | 'time' | 'default';
  confidence: number; // 0~1
}

export interface ResolveInput {
  segment: Segment;
  now: Date;
  manual?: ContextMode | null;
  lastTrailKeys?: readonly string[]; // 향후 동선 기반 보정용(현재 미사용 예약)
}

type Family = 'clinical' | 'student' | 'researcher';

function familyOf(segment: Segment): Family {
  if (segment === 'researcher') return 'researcher';
  if (segment === 'student') return 'student';
  return 'clinical'; // intern, r1~r4, fellow, attending, private
}

function clinicalByHour(hour: number): ContextMode {
  if (hour >= 21 || hour < 7) return 'oncall';
  if (hour >= 7 && hour < 11) return 'rounds';
  return 'opd';
}

export function resolveContext(input: ResolveInput): Context {
  if (input.manual) {
    return { mode: input.manual, source: 'manual', confidence: 1 };
  }
  const hour = input.now.getHours();
  const family = familyOf(input.segment);

  if (family === 'researcher') return { mode: 'research', source: 'default', confidence: 0.8 };
  if (family === 'student') return { mode: 'study', source: 'default', confidence: 0.7 };

  return { mode: clinicalByHour(hour), source: 'time', confidence: 0.6 };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile && npx jest src/lib/__tests__/clinicalContext.test.ts`
Expected: PASS (all 7).

> 주의: `now.getHours()`는 실행 환경 TZ 의존. 테스트는 `+09:00` 명시 ISO + jest 의 기본 TZ 가정. CI TZ 가 KST 가 아니면 Step 1 의 시각을 UTC 기준으로 환산하거나 `process.env.TZ='Asia/Seoul'` 를 `jest.config.js` 에 추가. (현 레포 테스트가 로컬 시간 가정으로 통과 중이면 그대로.)

- [ ] **Step 5: Commit**

```bash
cd mobile && npx tsc --noEmit && cd ..
git add mobile/src/lib/clinicalContext.ts mobile/src/lib/__tests__/clinicalContext.test.ts
git commit -m "feat(round-NNN): add ContextResolver pure logic (clinicalContext)"
```
> `round-NNN` = `git log --oneline | grep -oE 'round-[0-9]+' | head -1` + 1 로 치환.

---

### Task 2: NextStepMatrix 데이터 (`nextStepMatrix.ts`)

**Files:**
- Create: `mobile/src/data/nextStepMatrix.ts`
- Test: `mobile/src/data/__tests__/nextStepMatrix.test.ts`

- [ ] **Step 1: Write the failing test**

`mobile/src/data/__tests__/nextStepMatrix.test.ts`:

```typescript
/**
 * nextStepMatrix.ts — 데이터 무결성 + F250(행위동사 0) 가드 테스트.
 *   - 모든 라벨은 명사형. 처방/투여/권고/시행/처치 금지(spec §8).
 *   - 모든 라우트 키는 '/' 로 시작(expo-router path 형식).
 *   - 본문 0byte: 라벨은 짧은 명사구만(≤ 20자), 문장/지시 금지.
 */
import {
  NEXT_STEP_MATRIX,
  DEFAULT_NEXT_STEPS,
  type NextStep,
} from '../nextStepMatrix';
import type { ContextMode } from '@/lib/clinicalContext';

const BANNED_VERBS = ['처방', '투여', '권고', '시행', '처치']; // F250 행위동사

function allSteps(): NextStep[] {
  const out: NextStep[] = [];
  for (const byMode of Object.values(NEXT_STEP_MATRIX)) {
    for (const steps of Object.values(byMode)) out.push(...steps);
  }
  for (const steps of Object.values(DEFAULT_NEXT_STEPS)) out.push(...steps);
  return out;
}

describe('NEXT_STEP_MATRIX — 형태', () => {
  it('DEFAULT 가 모든 ContextMode 를 커버한다', () => {
    const modes: ContextMode[] = ['oncall', 'rounds', 'opd', 'study', 'research'];
    for (const m of modes) {
      expect(DEFAULT_NEXT_STEPS[m].length).toBeGreaterThan(0);
    }
  });

  it('모든 라우트 키는 "/" 로 시작', () => {
    for (const s of allSteps()) expect(s.key.startsWith('/')).toBe(true);
  });

  it('라벨은 비어있지 않고 20자 이하 명사구', () => {
    for (const s of allSteps()) {
      expect(s.label.length).toBeGreaterThan(0);
      expect(s.label.length).toBeLessThanOrEqual(20);
    }
  });
});

describe('NEXT_STEP_MATRIX — F250 행위동사 0 (SaMD 가드)', () => {
  it('어떤 라벨/힌트에도 처방·투여·권고·시행·처치 없음', () => {
    for (const s of allSteps()) {
      const hay = `${s.label} ${s.hint ?? ''}`;
      for (const v of BANNED_VERBS) {
        expect(hay.includes(v)).toBe(false);
      }
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile && npx jest src/data/__tests__/nextStepMatrix.test.ts`
Expected: FAIL — "Cannot find module '../nextStepMatrix'".

- [ ] **Step 3: Write minimal implementation**

`mobile/src/data/nextStepMatrix.ts`:

```typescript
/**
 * nextStepMatrix.ts — segment × 맥락 → 다음 한 걸음[].
 *
 * 제약(spec §8):
 *   - 본문 0byte: 라벨은 짧은 명사구만(가이드라인 본문/문장 X).
 *   - F250: 행위동사(처방/투여/권고/시행/처치) 0.
 *   - 라우트 키는 기존 expo-router path 재사용(routeLabels 와 정합).
 *
 * 데이터 품질이 안내판 성패(spec §9-1). 종이테스트 결과로 재큐레이션 가능 —
 * 구조/셀렉터는 데이터가 바뀌어도 유효.
 */
import type { Segment } from '@/stores/auth';
import type { ContextMode } from '@/lib/clinicalContext';

export interface NextStep {
  key: string;   // expo-router route (예: '/cards/antibiotics')
  label: string; // 명사형 한국어, ≤20자, 행위동사 0
  hint?: string; // 보조 한 줄(명사형)
}

type ModeMap = Record<ContextMode, NextStep[]>;

/** segment 미정의 맥락의 안전한 기본값 — 모든 mode 커버 필수. */
export const DEFAULT_NEXT_STEPS: ModeMap = {
  oncall: [
    { key: '/cards/night-mode', label: '당직 모드' },
    { key: '/cards/antibiotics', label: '경험적 항생제 참고' },
    { key: '/cards/handoff', label: '인계 체크리스트' },
    { key: '/scores', label: '점수 계산' },
  ],
  rounds: [
    { key: '/cards/round-prep', label: '회진 프렙' },
    { key: '/guidelines', label: '가이드라인' },
    { key: '/cards/lab-values', label: '검사 수치 해석' },
    { key: '/notes', label: '노트' },
  ],
  opd: [
    { key: '/guidelines', label: '가이드라인' },
    { key: '/cards/drug-interactions', label: '약물 상호작용' },
    { key: '/scores', label: '점수 계산' },
    { key: '/cards/patient-explain', label: '환자 설명 카드' },
  ],
  study: [
    { key: '/cards/physical-exam', label: '신체 진찰 가이드' },
    { key: '/cards/osce', label: 'OSCE/CPX 준비' },
    { key: '/guidelines', label: '가이드라인' },
    { key: '/notes', label: '학습 노트' },
  ],
  research: [
    { key: '/research', label: '연구' },
    { key: '/cards/papers', label: '이번 주 논문' },
    { key: '/cards/journal-club', label: '저널클럽' },
    { key: '/guidelines', label: '가이드라인' },
  ],
};

/**
 * segment 별 override. 비어있는 mode 는 DEFAULT 로 fallback(셀렉터에서 병합).
 * 초기 큐레이션은 핵심 3직군만 — 나머지는 DEFAULT 사용, 종이테스트 후 확장.
 */
export const NEXT_STEP_MATRIX: Partial<Record<Segment, Partial<ModeMap>>> = {
  r2: {
    oncall: [
      { key: '/cards/night-mode', label: '당직 모드' },
      { key: '/cards/antibiotics', label: '경험적 항생제 참고' },
      { key: '/cards/handoff', label: '인계 체크리스트' },
      { key: '/scores', label: '점수 계산', hint: '자주 쓰는 점수' },
    ],
  },
  intern: {
    oncall: [
      { key: '/cards/handoff', label: '인계 체크리스트' },
      { key: '/cards/night-mode', label: '당직 모드' },
      { key: '/cards/lab-values', label: '검사 수치 해석' },
      { key: '/cards/antibiotics', label: '경험적 항생제 참고' },
    ],
  },
  student: {
    study: [
      { key: '/cards/osce', label: 'OSCE/CPX 준비' },
      { key: '/cards/physical-exam', label: '신체 진찰 가이드' },
      { key: '/cards/medical-records', label: '의무기록 작성 가이드' },
      { key: '/guidelines', label: '가이드라인' },
    ],
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile && npx jest src/data/__tests__/nextStepMatrix.test.ts`
Expected: PASS (5).

- [ ] **Step 5: Commit**

```bash
cd mobile && npx tsc --noEmit && cd ..
git add mobile/src/data/nextStepMatrix.ts mobile/src/data/__tests__/nextStepMatrix.test.ts
git commit -m "feat(round-NNN): add NextStepMatrix data with F250 ban-word guard"
```

---

### Task 3: nextStepsFor 셀렉터 (`nextSteps.ts`)

**Files:**
- Create: `mobile/src/lib/nextSteps.ts`
- Test: `mobile/src/lib/__tests__/nextSteps.test.ts`

- [ ] **Step 1: Write the failing test**

`mobile/src/lib/__tests__/nextSteps.test.ts`:

```typescript
/**
 * nextSteps.ts — context + matrix 결합 셀렉터 테스트.
 *   - segment override 가 있으면 그것을, 없으면 DEFAULT 로 fallback.
 *   - limit 상한 적용.
 *   - 빈 입력에도 절대 throw 하지 않고 [] 또는 DEFAULT 반환.
 */
import { nextStepsFor } from '../nextSteps';
import { NEXT_STEP_MATRIX, DEFAULT_NEXT_STEPS } from '@/data/nextStepMatrix';

describe('nextStepsFor', () => {
  it('segment override 가 있으면 그 mode 의 스텝을 반환(r2/oncall)', () => {
    const steps = nextStepsFor('r2', 'oncall');
    expect(steps[0]).toEqual(NEXT_STEP_MATRIX.r2!.oncall![0]);
  });

  it('override 없는 mode 는 DEFAULT 로 fallback(r2/opd)', () => {
    const steps = nextStepsFor('r2', 'opd');
    expect(steps).toEqual(DEFAULT_NEXT_STEPS.opd.slice(0, 4));
  });

  it('override 자체가 없는 segment 는 DEFAULT(fellow/rounds)', () => {
    expect(nextStepsFor('fellow', 'rounds')).toEqual(DEFAULT_NEXT_STEPS.rounds.slice(0, 4));
  });

  it('limit 으로 상한(2)', () => {
    expect(nextStepsFor('r2', 'oncall', 2)).toHaveLength(2);
  });

  it('limit 이 데이터보다 크면 있는 만큼만', () => {
    const steps = nextStepsFor('student', 'study', 99);
    expect(steps.length).toBeLessThanOrEqual(4);
    expect(steps.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd mobile && npx jest src/lib/__tests__/nextSteps.test.ts`
Expected: FAIL — "Cannot find module '../nextSteps'".

- [ ] **Step 3: Write minimal implementation**

`mobile/src/lib/nextSteps.ts`:

```typescript
/**
 * nextSteps.ts — "다음 한 걸음[]" 셀렉터.
 * segment override → DEFAULT fallback → limit 상한. 순수·throw 없음.
 */
import type { Segment } from '@/stores/auth';
import type { ContextMode } from '@/lib/clinicalContext';
import {
  NEXT_STEP_MATRIX,
  DEFAULT_NEXT_STEPS,
  type NextStep,
} from '@/data/nextStepMatrix';

export const DEFAULT_NEXT_STEP_LIMIT = 4;

export function nextStepsFor(
  segment: Segment,
  mode: ContextMode,
  limit: number = DEFAULT_NEXT_STEP_LIMIT,
): NextStep[] {
  const override = NEXT_STEP_MATRIX[segment]?.[mode];
  const source = override && override.length > 0 ? override : DEFAULT_NEXT_STEPS[mode];
  const safe = source ?? [];
  return safe.slice(0, Math.max(0, limit));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd mobile && npx jest src/lib/__tests__/nextSteps.test.ts`
Expected: PASS (5).

- [ ] **Step 5: Commit**

```bash
cd mobile && npx tsc --noEmit && cd ..
git add mobile/src/lib/nextSteps.ts mobile/src/lib/__tests__/nextSteps.test.ts
git commit -m "feat(round-NNN): add nextStepsFor selector (context x matrix)"
```

---

### Task 4: 라벨 라우트 정합 가드 (routeLabels 연동)

**Files:**
- Modify: `mobile/src/data/__tests__/nextStepMatrix.test.ts` (테스트 추가만)
- Modify(조건부): `mobile/src/lib/routeLabels.ts`

> 목적: 매트릭스의 모든 라우트가 기존 `labelForRoute()` 로 사람이 읽는 라벨을 얻을 수 있는지 확인 → Plan 2 의 화면 렌더 시 "라벨 없는 죽은 링크" 방지. 새 코드 없음, 가드 테스트만(필요 시 라벨 보강).

- [ ] **Step 1: Write the failing test (append)**

`mobile/src/data/__tests__/nextStepMatrix.test.ts` 하단에 추가:

```typescript
import { labelForRoute } from '@/lib/routeLabels';

describe('NEXT_STEP_MATRIX — 라우트 정합', () => {
  it('모든 라우트 키가 labelForRoute 로 비어있지 않은 문자열을 돌려준다', () => {
    for (const s of allSteps()) {
      const label = labelForRoute(s.key);
      expect(typeof label).toBe('string');
      expect(label.length).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 2: Run test to verify behavior**

Run: `cd mobile && npx jest src/data/__tests__/nextStepMatrix.test.ts`
Expected: 만약 `labelForRoute` 가 미등록 키에 빈 문자열을 반환하면 FAIL → 해당 라우트를 `routeLabels.ts` `ROUTE_LABELS` 에 명사형으로 추가(아래 Step 3). 모두 통과하면 Step 3 skip.

- [ ] **Step 3: (필요 시) 누락 라우트 라벨 추가**

`mobile/src/lib/routeLabels.ts` 의 `ROUTE_LABELS` 객체에, FAIL 한 키만 명사형으로 추가. 예:

```typescript
  '/cards/round-prep': '회진 프렙',
  '/cards/patient-explain': '환자 설명 카드',
  '/cards/papers': '이번 주 논문',
  '/cards/journal-club': '저널클럽',
  '/cards/osce': 'OSCE/CPX 준비',
  '/cards/physical-exam': '신체 진찰 가이드',
  '/cards/medical-records': '의무기록 작성 가이드',
  '/cards/lab-values': '검사 수치 해석',
  '/cards/drug-interactions': '약물 상호작용',
  '/research': '연구',
```
> 행위동사 0 유지. `labelForRoute` 가 자체 fallback(키 → 가공) 을 갖고 있으면 추가 불필요할 수 있음 — Step 2 결과로 판단.

- [ ] **Step 4: Run full Plan-1 suite + typecheck**

Run:
```bash
cd mobile && npx jest src/lib/__tests__/clinicalContext.test.ts src/data/__tests__/nextStepMatrix.test.ts src/lib/__tests__/nextSteps.test.ts && npx tsc --noEmit
```
Expected: 3 suites PASS, tsc 0 errors.

- [ ] **Step 5: Commit**

```bash
git add mobile/src/data/__tests__/nextStepMatrix.test.ts mobile/src/lib/routeLabels.ts
git commit -m "test(round-NNN): guard NextStepMatrix routes resolve via labelForRoute"
```

---

## Self-Review (작성자 체크 완료)

**1. Spec coverage:** 이 Plan은 spec §5의 `ContextResolver`·`NextStepMatrix`(데이터)와 §9-1·§9-2 검증 토대를 구현. WayfinderHome/MetricStrip/PersonalizedRail/ReferenceHub/RoleTabScreen/ToolBuilder/MyInfo/5탭 셸은 **Plan 2~6**(아래 표)으로 명시 분리 — 누락 아님, 의도적 후속.

| Plan | 내용 | 의존 |
|---|---|---|
| 1 (이 문서) | ContextResolver + NextStepMatrix + nextStepsFor | 없음 |
| 2 | 5탭 셸(`_layout` + 5탭 manifest, 기존 라우트 보존) | 1 |
| 3 | WayfinderHome + MetricStrip + PersonalizedRail(My Tube 매핑) | 1,2 |
| 4 | ReferenceHub(세그먼트+밀도, REC 라벨 reconcile) | 2 |
| 5 | RoleTabScreen(병동 등) | 2,3 |
| 6 | ToolBuilder(tap-over-type)+TaskRoute / MyInfo(역할스위치·테마토글) | 2 |

**2. Placeholder scan:** TBD/TODO/"적절히 처리" 없음. 모든 코드 스텝에 실제 코드 포함. Task 4 Step 3 은 조건부지만 추가할 정확한 라벨을 명시.

**3. Type consistency:** `ContextMode`(Task1) ↔ `ModeMap`/매트릭스 키(Task2) ↔ `nextStepsFor` 시그니처(Task3) 일치. `NextStep`은 Task2 정의 후 Task3에서 import. `Segment`는 `@/stores/auth`(탐색 확인), `labelForRoute`는 `@/lib/routeLabels`(탐색 확인). `@/` alias 는 기존 코드 동일 사용.

**4. 알려진 결정/주의:** (a) 시간대 추론 TZ 의존 — Task1 Step4 주석에 대응. (b) F250 BANNED_VERBS 는 로컬 정의 — 기존 F250 lint 룰과 동기화 권장(후속 Plan 공유 상수화 검토). (c) REC 라벨(권고/타당/고려/비권고 vs 강권고/권고/선택적/반대) reconcile 은 Plan 4 범위.

---

## Execution Handoff

Plan 1 완료·저장: `docs/superpowers/plans/2026-05-31-guideone-ia-foundation.md`. 실행 옵션 2가지:

1. **Subagent-Driven (권장)** — task마다 신선한 subagent + task 간 리뷰, 빠른 반복.
2. **Inline Execution** — 이 세션에서 executing-plans 로 배치 실행 + 체크포인트 리뷰.

어느 방식으로?
