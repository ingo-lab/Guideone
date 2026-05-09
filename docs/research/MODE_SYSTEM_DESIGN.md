# GuideOne — 5-Mode Persona System Design (Round 108-115)

> **목적**: HM03 (round-85, 9-department presets) 위에 **ROLE 모드 5개 (연구자 / 본과생 / 인턴 / 레지던트 / 교수님)** 를 직교 (orthogonal) 축으로 추가. HM01 license tier · HM02 hospital config · HM03 department · HO/PG/EDU/EN feature presets 와 일관 통합.
>
> **연관 문서**:
> - 코드 — [`mobile/src/data/departmentPresets.ts`](../../mobile/src/data/departmentPresets.ts) · [`mobile/src/stores/auth.ts`](../../mobile/src/stores/auth.ts) · [`mobile/src/lib/useDepartmentPreset.ts`](../../mobile/src/lib/useDepartmentPreset.ts) · [`mobile/src/stores/hospitalConfig.ts`](../../mobile/src/stores/hospitalConfig.ts)
> - 리서치 — [`HOSPITAL_MODES.md`](./HOSPITAL_MODES.md) · [`USER_PERSONAS_KR.md`](./USER_PERSONAS_KR.md) · [`ROADMAP_2026.md`](./ROADMAP_2026.md) · [`HANDOFF_TRANSFER.md`](./HANDOFF_TRANSFER.md) · [`PAGING_CALL.md`](./PAGING_CALL.md)
> - 정책 — [`docs/LEGAL.md`](../LEGAL.md) · [`docs/GUIDELINE_LICENSE_TIERS.md`](../GUIDELINE_LICENSE_TIERS.md)
>
> **작성**: 2026-05-10 · solution-architect (with input from product-manager, ui-ux-designer, mobile-dev)
> **상태**: DRAFT v0.1 — 시험 후 사용자 인터뷰로 검증·갱신.

---

## 0. TL;DR — 한 페이지 결정 요약

1. **ROLE × DEPARTMENT 직교 모델 채택**. ROLE 은 **사용자 경력 단계** (M3-M4 / 인턴 / R1-R4·fellow / attending / researcher), DEPARTMENT 는 **현재 로테이션·전공**. 둘 다 nullable, 둘 다 user-mutable, 두 축의 곱으로 home / feature visibility 결정.
2. **Backward compat**: 기존 `Segment` 타입 (auth.ts L7-L20) 의 9 값을 RoleMode 5 값으로 자동 매핑. `DepartmentCode` 9 값은 그대로 보존. **DB migration 불요** (기존 segment field 유지, role 은 derived getter).
3. **HM01 license × role 매핑**: visitor → research mode 가능 (PubMed read-only) · student tier → 본과생 default · physician tier → 인턴/R1-R4/attending 중 직접 선택 (license 가 강제하지 않음, 사용자 자기보고).
4. **Mode switcher**: `app/profile/mode.tsx` 신규 — 기존 `app/profile/specialty.tsx` 패턴 재사용. Top-bar quick-switch 는 v1.5 (round-115+).
5. **5 experimental features** — round-108~115 범위에서 ship 우선순위:
   - **R108**: 본과생 KMLE 모의고사 (FSRS 위에 얹는 시험 모드) — *Largest user base, lowest SaMD risk*.
   - **R109**: 레지던트 분과 case archive (notes templates 확장) — *Highest retention impact*.
   - **R110**: 연구자 PubMed citation manager (research.tsx 확장) — *Lowest SaMD risk, ships fastest*.
   - **R112**: 인턴 술기 simulator (checklist 확장) — *Medium effort, but skill-priority gap*.
   - **R114**: 교수님 OSCE/case builder (teaching/* 신규) — *Niche but partnership leverage*.

**가드레일**: ROLE 변경은 home/visibility 만 영향. 가이드라인 카드 본문·계산기 출력·SaMD-safe `recommendationKo: never` 컨트랙트는 모든 모드에서 동일.

---

## 1. Background — 현재 상태 (2026-05-10)

### 1.1 이미 존재하는 축
- **`Segment`** (auth.ts L7) — 9 값: `student | intern | r1 | r2 | r3 | r4 | fellow | attending | researcher`. 가입 시 사용자가 선택. 여러 곳에서 visibility gate (예: `student` 만 Learn 탭, R45 home 의 quickActions fallback).
- **`DepartmentCode`** (departmentPresets.ts L19) — 9 값: `er | im | sx | peds | anesth | psych | fm | intern | student`. **HM03 round-85 추가**, `user.department` 에 저장. nullable (visitor / 미선택).
- **`LicenseTier`** (auth.ts L26) — 3 값: `visitor | student | physician`. **HM01 round-87 추가**. `licenseStatus` (unverified/pending/approved/rejected) + `licenseExpiresAt`.
- **`HospitalCode`** (hospitalConfig.ts L27) — 6 값: `default | amc | snuh | smc | severance | cmcseoul`. **HM02 round-84 추가**.

### 1.2 본 작업이 추가하는 것
- **`RoleMode`** — 5 값: `researcher | student | intern | resident | attending`. **사용자가 보는 UI 라벨**: 연구자 / 본과생 / 인턴 / 레지던트 / 교수님.
- **5 feature presets** (1 per role). Department preset 과 **직교** (department 가 필요 없으면 role-only 도 작동).
- **Mode switcher UX** — 단일 settings screen + 향후 quick-toggle.

### 1.3 직교성의 의미
HM03 의 9 DEPARTMENT 와 새 5 ROLE 는 **곱셈 관계**가 아닌 **합집합 우선** — UI 가 너무 좁아지지 않도록.

```
home_layout = ROLE_PRESET (top section) + DEPARTMENT_PRESET (quick actions section)
              ─────────────────────────   ─────────────────────────────────────────
              "내 학습/일/진료 단계"      "오늘 어느 분과 가이드 보고 있나?"
              연구자/본과생/인턴/...       ER/IM/Sx/Peds/...
```

겹치는 사용자 경우의 수:
- **본과생 + ER**: 응급 로테이션 중인 PK 학생 → ROLE=student, DEPT=er.
- **R3 + IM**: 내과 R3 → ROLE=resident, DEPT=im.
- **교수 + Peds**: 소아과 attending → ROLE=attending, DEPT=peds.
- **연구자 (no dept)**: PhD researcher → ROLE=researcher, DEPT=null.
- **인턴 + Sx 로테이션**: PGY-1 외과 로테 → ROLE=intern, DEPT=sx.

---

## 2. Task 1 — 데이터 모델 설계

### 2.1 결정: ROLE 은 별도 type, DEPARTMENT 와 분리

```typescript
// mobile/src/data/roleModes.ts (NEW)
export type RoleMode =
  | 'researcher'   // 연구자 (PhD, 임상연구자, MD-PhD)
  | 'student'      // 본과생 (M3-M4, PK)
  | 'intern'       // 인턴 (PGY-1)
  | 'resident'     // 레지던트 (R1-R4 + fellow)
  | 'attending';   // 교수님 (attending, fellow attending, 봉직, 개원)
```

**왜 분리**:
1. **개념적 직교성** — ROLE 은 *사용자 자체의 학습/진료 단계*, DEPARTMENT 는 *오늘 어느 분과 책 펴고 있나*. 사용자가 분과를 바꾸지 않아도 학습 단계는 매년 변함.
2. **Granularity 차이** — DEPARTMENT 9 값은 임상 분과 단위, ROLE 5 값은 인증·UX 그룹 단위. 결합 시 9 × 5 = 45 cell matrix 는 P0 에서 maintain 불가능.
3. **Sparsity** — `intern` 은 어떤 분과도 가능 (rotation), `researcher` 는 분과가 없을 가능성 높음. 직교 모델이 sparse 하지만 합리적.
4. **Backward compat** — 기존 `Segment` (9 값) 는 그대로 두고, ROLE 은 *derived* / 자기보고 — 마이그레이션 0 줄.

### 2.2 기존 `Segment` 와의 매핑

`Segment` 9 값 → `RoleMode` 5 값. 자동 derivation 함수 (`segmentToRole(seg)`):

| Segment | → RoleMode | 비고 |
|---|---|---|
| `student` | `student` | 1:1 |
| `intern` | `intern` | 1:1 |
| `r1` | `resident` | merged |
| `r2` | `resident` | merged |
| `r3` | `resident` | merged |
| `r4` | `resident` | merged |
| `fellow` | `resident` | merged (펠로우는 superficially attending 이지만 학습 곡선상 resident 와 더 비슷) |
| `attending` | `attending` | 1:1 |
| `researcher` | `researcher` | 1:1 |

**단, `fellow` 매핑은 사용자가 manual override 가능** (subspecialty fellow 가 자신을 attending 으로 보길 원하면). user.role 필드가 우선.

### 2.3 HM01 license tier × ROLE 매핑

| LicenseTier | 허용 RoleMode | UX |
|---|---|---|
| `visitor` | `researcher`, `student` (read-only KMLE) | Soft block: "물리 의사 인증 후 인턴/레지던트/교수님 모드 사용 가능" |
| `student` | `student` (default), `researcher` | 본과생 모드가 default. 연구자는 연구실 학생 case |
| `physician` | `intern`, `resident`, `attending`, `researcher` | physician tier 진입 시 자기 단계 자기보고 (license 가 단계까지는 검증 X — KMA 가 manual review 단계만 검증) |

**왜 license 가 role 을 강제하지 않나**: KMA 면허신고증은 의사인지만 검증. PGY 단계는 메디스태프조차 manual self-report. GuideOne 은 이걸 license 강제로 하지 않고, **자기보고 + 의심스러운 변경 시 audit log 기록** 으로 처리. 단계 사칭은 도덕 risk 이며 SaMD risk 는 아님 (UI 만 영향).

### 2.4 DemoUser 확장 (auth.ts)

기존 `DemoUser` interface 에 1 필드 추가:

```typescript
export interface DemoUser {
  // ... 기존 필드들 ...
  /**
   * Round 108+ — Role mode (5 values, orthogonal to department).
   * null = derive from segment via segmentToRole(). User can override.
   * UI label maps:
   *   researcher → 연구자
   *   student → 본과생
   *   intern → 인턴
   *   resident → 레지던트
   *   attending → 교수님
   */
  role?: RoleMode | null;
}
```

`useRoleMode()` hook (parallel to `useDepartmentPreset()`):

```typescript
// mobile/src/lib/useRoleMode.ts (NEW)
import { useAuthStore } from '@/stores/auth';
import { segmentToRole } from '@/data/roleModes';

export function useRoleMode(): RoleMode {
  const { role, segment } = useAuthStore((s) => ({
    role: s.user?.role,
    segment: s.user?.segment,
  }));
  if (role) return role;
  if (segment) return segmentToRole(segment);
  return 'student'; // fallback for visitor
}
```

### 2.5 Backward compatibility checklist

- [x] 기존 `Segment` 9 값 보존 — DB migration 불요.
- [x] `useDepartmentPreset()` 변경 X.
- [x] `user.department` 변경 X.
- [x] `LicenseTier` 변경 X.
- [x] `HospitalCode` 변경 X.
- [x] 기존 home 화면 — `quickActionsForSegment(segment)` 함수는 유지, `useDepartmentPreset()` override 도 유지.
- [x] 추가만: `user.role` (optional), `useRoleMode()` (derived), `RoleMode` preset.

---

## 3. Task 2 — Mode → Feature visibility matrix

### 3.1 Visibility 등급

| 등급 | 의미 | UI |
|---|---|---|
| **PROMOTED** | Home 상단 promoted card 또는 first quickAction | 첫 화면 위쪽 |
| **VISIBLE** | 일반 메뉴/탭에서 접근 가능 | 평소 위치 |
| **HIDDEN** | 직접 URL 진입은 가능, 메뉴에서는 숨김 | 메뉴 X |
| **GATED** | 면허/탭/요건 미충족 시 부드러운 차단 | "{license}" 인증 후 사용 가능 |

### 3.2 17-row × 5-mode visibility matrix

| Feature ID | 한 줄 설명 | researcher | student | intern | resident | attending |
|---|---|---|---|---|---|---|
| **F210** 검색 | 가이드라인 한국어 검색 (citation-pinned) | PROMOTED | PROMOTED | PROMOTED | PROMOTED | PROMOTED |
| **F230** 재진 체크 | 만성질환 follow-up 체크 (외래용) | HIDDEN | HIDDEN | VISIBLE | VISIBLE | PROMOTED |
| **F250** 점수 계산기 | Score-only output, `recommendationKo: never` | VISIBLE | PROMOTED | PROMOTED | PROMOTED | VISIBLE |
| **F340** 북마크/외래 5분 | 1탭 quick-card | VISIBLE | VISIBLE | VISIBLE | PROMOTED | PROMOTED |
| **EDU01** FSRS SR | Spaced repetition 카드 | VISIBLE | PROMOTED | VISIBLE | VISIBLE | HIDDEN |
| **EDU02** Calc→SR | 계산기 결과 → SR 카드 auto-gen | VISIBLE | PROMOTED | VISIBLE | VISIBLE | HIDDEN |
| **EN01** Streak | SR streak + freeze tokens (Duolingo widget) | VISIBLE | PROMOTED | VISIBLE | HIDDEN | HIDDEN |
| **EN02** Daily curation | Daily 5-min 가이드라인 | VISIBLE | VISIBLE | VISIBLE | VISIBLE | PROMOTED |
| **HM01** License | 면허 인증 3-tier | VISIBLE | VISIBLE | VISIBLE | VISIBLE | VISIBLE |
| **HM02** Hospital cfg | STEMI/sepsis 임계값 hospital-specific | HIDDEN | HIDDEN | VISIBLE | PROMOTED | VISIBLE |
| **HM03** Dept preset | 9 부서 preset switcher | VISIBLE | VISIBLE | VISIBLE | VISIBLE | VISIBLE |
| **HM04** Multi-tenant | RLS hospital workspace | HIDDEN | HIDDEN | GATED | VISIBLE | VISIBLE |
| **HO01** 진료의뢰서 PDF | 별지 제4호 양식 wizard | HIDDEN | HIDDEN | GATED | VISIBLE | PROMOTED |
| **HO04** 의뢰서 inbox | 받은 의뢰서 매칭 + 추적 | HIDDEN | HIDDEN | GATED | VISIBLE | PROMOTED |
| **PG01** Paging | Urgency 4-tier + ack | HIDDEN | HIDDEN | PROMOTED | PROMOTED | VISIBLE |
| **PG02** On-call routing | "오늘 당직" widget | HIDDEN | HIDDEN | PROMOTED | PROMOTED | VISIBLE |
| **C2** Drug dose | 신/간 조정 + KFDA + DUR + HIRA | VISIBLE | VISIBLE | PROMOTED | PROMOTED | VISIBLE |
| **Note Templates (R106)** | SOAP/H&P/discharge templates | HIDDEN | VISIBLE (학생용 SOAP) | PROMOTED (당직 brief) | PROMOTED (분과별) | PROMOTED (외래 5분) |
| **Research/PubMed** (`research.tsx`) | PubMed search + IF 슬라이더 | PROMOTED | VISIBLE | HIDDEN | VISIBLE | VISIBLE |

**해석**:
- **researcher**: 검색 + PubMed + Note (메모) 위주. 임상 timer/paging/handoff 모두 hidden.
- **student**: KMLE prep 위주 — SR + EN01 streak + 점수 계산기 (실습용). 외래/입원/paging 은 hidden.
- **intern**: 응급+당직 핵심 — paging/oncall/drug dose/symptom search promoted. SR 은 visible (보드 시험 prep).
- **resident**: 분과별 work — handoff/hospital config/notes templates promoted. SR 은 visible (전문의 시험 prep).
- **attending**: 외래 5분/EN02 daily curation/HO01 진료의뢰서 promoted. SR/streak 은 hidden (스스로 학습 모드 OFF).

### 3.3 Visibility 적용 위치

| 컴포넌트 | 어떻게 visibility 가 작동하나 |
|---|---|
| `app/(tabs)/index.tsx` (home) | top section 은 ROLE PROMOTED, quickActions 는 DEPT preset 의 6개 (재정렬: PROMOTED features 먼저) |
| `app/(tabs)/_layout.tsx` (tab bar) | Learn 탭은 EDU01 PROMOTED 한 모드만 노출 (researcher/student/intern/resident) |
| `app/profile/index.tsx` | 모든 feature 는 메뉴에 노출 (HIDDEN 도 manual deep-link), but "추천" 섹션은 PROMOTED |
| `app/handoff/index.tsx`, `app/paging/*` | GATED 시 license modal 노출 (HM01 verify physician → 다시) |

### 3.4 Visibility 단일 함수

```typescript
// mobile/src/lib/featureVisibility.ts (NEW)
export type FeatureId =
  | 'F210' | 'F230' | 'F250' | 'F340'
  | 'EDU01' | 'EDU02' | 'EN01' | 'EN02'
  | 'HM01' | 'HM02' | 'HM04'
  | 'HO01' | 'HO04' | 'PG01' | 'PG02'
  | 'C2' | 'NOTES' | 'RESEARCH';

export type Visibility = 'promoted' | 'visible' | 'hidden' | 'gated';

const MATRIX: Record<RoleMode, Record<FeatureId, Visibility>> = {
  researcher: { F210: 'promoted', F230: 'hidden', /* … */ },
  student:    { F210: 'promoted', F230: 'hidden', /* … */ },
  intern:     { F210: 'promoted', F230: 'visible', /* … */ },
  resident:   { F210: 'promoted', F230: 'visible', /* … */ },
  attending:  { F210: 'promoted', F230: 'promoted', /* … */ },
};

export function visibilityOf(role: RoleMode, feature: FeatureId): Visibility {
  return MATRIX[role][feature];
}
```

이 단일 lookup 함수가 home / tab layout / profile menu 모두에서 호출됨. 매트릭스 변경 = 한 파일.

---

## 4. Task 3 — Mode switcher UX architecture

### 4.1 Storage 결정

**option A**: 새 `mode.ts` store (별도 zustand 파일, persist)
**option B**: `auth.ts` 의 `DemoUser.role` 필드 추가

**선택: B**. 이유:
1. ROLE 은 사용자 정체성의 일부 — auth.ts 가 자연스러운 home.
2. 새 store 는 hydration race condition 추가 — 이미 `_hasHydrated` 가 정확히 동작 중. 둘 다 hydrate 되기 전 전환 race 위험.
3. `setDepartment`, `setSpecialty` 패턴이 이미 auth.ts 안에 있음 → `setRole` 만 추가.
4. Migration 0 — 기존 user 는 `role: undefined` → `useRoleMode()` 가 segment 로 derive.

### 4.2 신규 파일

```
mobile/app/profile/mode.tsx     ← 모드 선택 화면 (자기보고)
mobile/src/data/roleModes.ts    ← RoleMode 타입 + ROLE_PRESETS + segmentToRole
mobile/src/lib/useRoleMode.ts   ← derived hook
mobile/src/lib/featureVisibility.ts ← 17 × 5 매트릭스
mobile/__tests__/lib/featureVisibility.test.ts  ← 매트릭스 무결성 테스트
mobile/__tests__/data/roleModes.test.ts          ← segmentToRole 정합성
```

### 4.3 신규 화면 — `app/profile/mode.tsx`

기존 `app/profile/specialty.tsx` 의 패턴 1:1 재사용. 5개 카드, 각 카드는:
- 이모지 + 한글 라벨 + 영어 라벨
- 1 줄 설명 ("외래 5분 · 진료의뢰서 · 가이드라인 빠른 참조")
- "이 모드의 추천 기능 N개" 미리보기 (PROMOTED 만 N개)
- 면허 요건 표시 (intern/resident/attending 은 physician tier 권장 안내)
- 선택 → `useAuthStore.setRole(role)` → 이전 화면 자동 복귀

**A11Y**: 각 카드 hit-zone 64px+ (A11Y_TOUCH_TARGETS.md 기준), 한국어 voice-over 라벨.

### 4.4 진입 지점 (4 곳)

1. **첫 onboarding** — 가입 시 RoleMode 선택 (`onboarding.tsx` extension). visitor 는 default `student`.
2. **Profile menu** — `app/profile/index.tsx` 에 "모드 변경" row 추가 (specialty/hospital/department 와 동일 위치).
3. **Top-bar quick switcher** — v1.5 (round-115+). Slack/Notion 의 workspace switcher 와 유사. **v1.0 은 X** — UI 복잡도 ↑.
4. **HM01 license verify 후 promote prompt** — physician 인증 직후 "인턴/레지던트/교수님 중 골라주세요" modal. 거부 가능.

### 4.5 Default by HM01 license × initial sign-up

| Sign-up 경로 | 초기 RoleMode |
|---|---|
| Visitor (skip onboarding) | `student` (read-only, KMLE-friendly) |
| Student tier 진입 (.ac.kr 인증) | `student` |
| Physician tier 진입 (KMA 면허) | onboarding 추가 step "인턴 / 레지던트 / 교수님 중 선택" |
| Researcher path (visitor → research focus) | `researcher` (사용자가 onboarding 에서 "임상 진료 안 해요" 선택 시) |

### 4.6 Migration plan (round-108 ship)

```
1. auth.ts version: 2 → 3
2. onRehydrateStorage migration:
   if user.role is undefined:
     user.role = segmentToRole(user.segment ?? 'student')
3. _hasHydrated wait + role derived → home renders correctly first paint.
```

**Roll-back**: `user.role` 만 무시하면 즉시 v2 동작 — 매트릭스 lookup 이 fallback 으로 segmentToRole 사용.

### 4.7 Top-bar quick switcher (v1.5+)

향후 round-115+ 에서 추가. Slack-style — top-bar 좌상단 chip "본과생 · 응급의학과 · 서울아산". 탭 시 sheet 가 올라와서 ROLE/DEPT/HOSPITAL 3 축 모두 변경 가능. **v1.0 ship 안 함** — modal stack 복잡도 + screenshot QA 부담.

---

## 5. Task 4 — 5 Experimental Feature Scaffolding

### 5.1 연구자 — PubMed Citation Manager

**확장**: `app/research.tsx` (round-19 PubMed) + 새 saved-citation store.

**File paths**:
- `mobile/app/research/citations.tsx` — 새 화면 (저장된 인용 list).
- `mobile/app/research/[pmid].tsx` — 새 detail (existing pubmedDetail extension, +Save / +Note).
- `mobile/src/stores/savedCitations.ts` — 새 zustand store (AsyncStorage persist).
- `mobile/src/features/citations/exportRis.ts` — RIS/BibTeX export 유틸.

**Data model sketch**:
```typescript
interface SavedCitation {
  id: string;
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  year: number;
  impactFactor?: number;
  abstract: string;
  doi?: string;
  notes: string; // local annotation
  tags: string[]; // user-defined
  collection?: string; // "PhD chapter 1" etc.
  savedAt: number;
}

interface SavedCitationStore {
  citations: Record<string, SavedCitation>;
  collections: string[];
  addCitation: (c: Omit<SavedCitation, 'id' | 'savedAt'>) => string;
  updateNotes: (id: string, notes: string) => void;
  exportRis: (collectionId?: string) => string;
  exportBibtex: (collectionId?: string) => string;
}
```

**Risks**:
1. **SaMD**: `recommendationKo: never` — citation 자체에는 권고 텍스트가 들어가지 않음 (PubMed abstract 는 학술적 description). User notes 는 사용자 책임 (disclaimer footer attach).
2. **Copyright**: PubMed abstract 는 NLM/NIH public domain (US gov works). 단 *full text* 다운로드는 X — DOI link 만 export.
3. **Scaling**: 10,000+ citation user 의 RIS export 가 메모리 spike. JSON export 는 stream-based. AsyncStorage 5MB cap → 1,000 citations (~5KB each) 가 한계.

**Effort**: **S** (1주 — research.tsx 이미 가동, store + 2 화면 + export 만).

### 5.2 본과생 — KMLE 모의고사

**확장**: 새 `app/exam/kmle.tsx` + EDU01 FSRS 활용.

**File paths**:
- `mobile/app/exam/index.tsx` — 시험 list (KMLE / 보드 시험 prep / 자체 quiz).
- `mobile/app/exam/kmle/index.tsx` — KMLE 모의고사 home (연도별, 분과별).
- `mobile/app/exam/kmle/[setId].tsx` — 시험 본체 (50-200 문항, timer).
- `mobile/app/exam/kmle/result/[sessionId].tsx` — 결과 + SR 카드로 변환.
- `mobile/src/data/kmleQuestions.ts` — 시드 데이터 (저작권 안전 *공개* 기출 only — 보건의료인국가시험원 공개분).
- `mobile/src/stores/examSessions.ts` — 시험 응시 history.
- `mobile/src/features/exam/scoring.ts` — 채점 + weak-topic detection.

**Data model sketch**:
```typescript
interface KmleQuestion {
  id: string;
  year: number;
  section: 'medicine' | 'surgery' | 'peds' | 'obgy' | 'preventive' | 'public_health';
  topic: string; // links to guideline_id when possible
  stem: string;
  choices: { key: 'A' | 'B' | 'C' | 'D' | 'E'; text: string }[];
  correctKey: string;
  explanation: string;
  guidelineRef?: string; // F210 cross-link
  source: 'kuksiwon_public' | 'user_donated'; // 저작권 분리
}

interface ExamSession {
  id: string;
  setId: string;
  startedAt: number;
  finishedAt?: number;
  answers: Record<string, string>; // questionId → choiceKey
  score: number;
  weakTopics: string[];
}
```

**Risks**:
1. **SaMD**: KMLE 문제는 *교육* 콘텐츠 — 환자 의사결정 X. `recommendationKo: never` 우회 필요 X. 단, 문제 해설에 임상 권고가 들어가면 문제. 정책: 해설은 *문항의 정답 근거*만, 임상 권고는 학회 가이드라인 deep-link (F210) 으로 푸시.
2. **Copyright**: KMLE 문제는 보건의료인국가시험원이 보유. *공개 기출* 만 사용 (공개된 해설집 + 저자 명시 + 출처 표기 + Public Sector Sharing 정책). 사용자 기증분은 reviewer 검수 후 익명화.
3. **Scaling**: 5년치 × 5 분과 × 100 문항 = 2,500 문항. AsyncStorage OK. SR 통합 시 weak topic 자동 SR 카드 생성 → cards table 폭증 risk → daily SR 한도 (50/day for student) 가 자연 cap.

**Effort**: **L** (3-4주 — 시드 데이터 검증 + 5 화면 + scoring + SR 통합 + content-curator 사인오프).

### 5.3 인턴 — 술기 Simulator

**확장**: 새 `app/skills/[procedure].tsx` + 기존 `app/checklist/` 확장.

**File paths**:
- `mobile/app/skills/index.tsx` — 술기 list (PIVC / Foley / ABGA / NG tube / CPR …).
- `mobile/app/skills/[procedure].tsx` — 술기 step-by-step + 체크리스트 + video link.
- `mobile/src/data/skillProcedures.ts` — 시드 데이터.
- `mobile/src/stores/skillProgress.ts` — 술기 완료 history (자기 학습용).

**Data model sketch**:
```typescript
interface SkillProcedure {
  id: string;
  code: 'pivc' | 'foley' | 'abga' | 'ng_tube' | 'cpr' | 'lp' | 'thoracentesis' | 'arterial_line';
  name_ko: string;
  name_en: string;
  category: 'vascular' | 'airway' | 'fluid' | 'cardiac' | 'neuro' | 'gi';
  steps: SkillStep[];
  videoLinks: string[]; // YouTube external (외부 link only — copyright safe)
  troubleshootingTips: string[];
  citations: string[]; // 학회 술기 매뉴얼 deep link
}

interface SkillStep {
  order: number;
  title: string;
  detail: string;
  warningKo?: string; // "주의: 환자 자세 확인 필수"
}

interface SkillProgress {
  procedureId: string;
  attempts: { startedAt: number; completedAt?: number; success?: boolean }[];
}
```

**Risks**:
1. **SaMD**: 술기 모드는 의료기기 회피선이 가깝다. **출력 = 교육 자료, 환자 의사결정 X**. UI 에는 "본 자료는 술기 학습용이며, 환자 처치는 supervisor 지시에 따르십시오" 영구 footer.
2. **Copyright**: 학회 술기 매뉴얼 본문 inline 표시 X — citation deep link 만. YouTube embed 는 학회 공식 채널 only. 사용자가 직접 자기 영상 업로드는 v2.0 까지 X (UGC moderation 부담).
3. **Scaling**: 30+ 술기 × 5-10 step × 시드 검증 → content-curator 작업량 초기 large. **Phase 0 = 5 핵심 술기** (PIVC / Foley / ABGA / CPR / NG) 만 ship.

**Effort**: **M** (2-3주 — 시드 5 술기 + 2 화면 + checklist 통합 + clinical-validator 검수).

### 5.4 레지던트 — 분과 Case Archive

**확장**: 기존 notes/templates (round-106) 확장 + 분과별 case 라이브러리.

**File paths**:
- `mobile/app/cases/index.tsx` — 분과별 case list.
- `mobile/app/cases/[caseId].tsx` — case detail (anonymized).
- `mobile/app/cases/new.tsx` — 새 case 작성 (anonymization wizard).
- `mobile/src/stores/caseArchive.ts` — local cases (server X — PHI 0).
- `mobile/src/features/cases/anonymize.ts` — auto-mask 패턴 (이름/생년월일/진단명).
- `mobile/src/features/cases/templates.ts` — 분과별 case template (extends notesTemplates).

**Data model sketch**:
```typescript
interface ClinicalCase {
  id: string;
  caseNumber: string; // 사용자 자체 번호 (NOT 환자 ID)
  department: DepartmentCode;
  templateId?: string; // notes/templates link
  title: string; // anonymized one-liner
  presentation: string; // text — anonymizer 가 처리
  workup: string;
  diagnosis: string;
  management: string;
  outcome: string;
  guidelineRefs: string[]; // F210 cross-links
  tags: string[];
  createdAt: number;
  updatedAt: number;
  /** PIPA: 환자 식별 위험도 자동 점수. > 0.5 면 publish blocked. */
  identifiabilityRisk: number;
  isPrivate: boolean; // device-only or share with workspace (HM04 phase)
}
```

**Risks**:
1. **SaMD**: case archive 는 *경험 누적용*. 다른 사용자에게 "이 환자도 같은 처치하세요" 라고 *권고하지 않음* — UI 에 "참고 사례, 본 사례는 환자 의사결정 자료 X" footer.
2. **Copyright + PIPA**: 환자 데이터 anonymization 이 핵심. 자동 PII detector (이름/주민번호/병원명/생년월일 regex + ML scrub) + 사용자 manual review + identifiability risk score (k-anonymity 5+ before share).
3. **Scaling**: AsyncStorage 5MB → ~200 case (~25KB each). Server sync (HM04 RLS workspace) 는 Phase 1.5 까지 X. 이후 hospital workspace 단위 share — anonymization 기준 통과한 case 만.

**Effort**: **M-L** (3주 — 2 화면 + anonymizer + template 통합 + clinical-validator 사인오프).

### 5.5 교수님 — 교육 케이스 빌더 + OSCE

**신규**: `app/teaching/*` 전체 신규 디렉토리.

**File paths**:
- `mobile/app/teaching/index.tsx` — 교육 자료 home.
- `mobile/app/teaching/cases/index.tsx` — 교육 케이스 list (자기 작성 + 공유).
- `mobile/app/teaching/cases/builder.tsx` — 케이스 builder wizard.
- `mobile/app/teaching/osce/index.tsx` — OSCE station list.
- `mobile/app/teaching/osce/[stationId].tsx` — OSCE 시뮬레이션 (timer + checklist).
- `mobile/src/stores/teachingCases.ts` — store.
- `mobile/src/data/osceTemplates.ts` — OSCE template 시드.
- `mobile/src/features/teaching/casebuilder.ts` — case wizard 로직.

**Data model sketch**:
```typescript
interface TeachingCase {
  id: string;
  authorId: string; // attending only
  scenario: string; // patient presentation
  learningObjectives: string[];
  guidelineRefs: string[]; // F210
  questions: { stem: string; expectedAnswer: string; rubricPoints: number }[];
  difficulty: 'M3' | 'M4' | 'intern' | 'r1' | 'r2+';
  audience: ('student' | 'intern' | 'resident')[];
  shareScope: 'private' | 'department' | 'hospital' | 'public';
}

interface OsceStation {
  id: string;
  code: string;
  title: string;
  patientScenario: string;
  expectedActions: { order: number; action: string; rubricPoint: number }[];
  timeLimitMin: number;
  examinerNotes: string;
}
```

**Risks**:
1. **SaMD**: teaching case 는 *교육*. UI 영구 disclaimer "교육 자료, 환자 의사결정 X". 단, 학생/인턴이 case 를 임상으로 응용할 risk → "참고 cases, 환자 처치 X" 매 화면 footer.
2. **Copyright**: 교수가 작성한 case 의 IP 는 작성자 — GuideOne 은 hosting only. 학회 / 병원 자체 OSCE 자료 사용 시 사용자 책임. 학회 공식 OSCE template (KAMS 등) 는 partnership 협의 후 사용.
3. **Scaling**: 교수님 모드는 user base 가 작음 (~5%) but per-user content 생산량 ↑. workspace publish 시 moderation 부담 ↓ (자체 publish, 학생 viewer many).

**Effort**: **L** (4주 — 5 화면 + builder + osce engine + content-curator 시드 + partnership-coordinator 학회 협의).

### 5.6 5 features summary table

| Feature | Mode | Effort | SaMD risk | Copyright risk | Scaling risk | First user value |
|---|---|---|---|---|---|---|
| PubMed citation mgr | researcher | S | Low | Low | Low | High (export to thesis) |
| KMLE 모의고사 | student | L | Low | Med (시험원 정책) | Low | Very high (KMLE = critical milestone) |
| 술기 simulator | intern | M | Med | Low | Low | High (인턴 daily skills) |
| Case archive | resident | M-L | Med | Med (PIPA) | Med | High (포트폴리오 + 보드 prep) |
| Teaching builder + OSCE | attending | L | Med | Med (학회 협의) | Low | Med (작은 base, 큰 per-user) |

---

## 6. Task 5 — Implementation Order (round-108 ~ 115)

### 6.1 우선순위 결정 기준

1. **User base size** — 본과생 + 인턴 + R1-R4 가 ~85% 사용자 → 큰 base 우선.
2. **SaMD safety** — Low SaMD risk 우선 (기존 contract 깨지 않음).
3. **Backward compat** — 기존 9 dept preset 변경 X. 새 RoleMode 만 layered.
4. **Critical milestone fit** — 본과생 KMLE (1월) > 레지던트 보드 시험 (3월) > 인턴 술기 (3-12월) > 교수 OSCE (분기) > 연구자 publication (지속).
5. **Partnership leverage** — 학회 / 시험원 / 의대 partnership 가능성.

### 6.2 Round-by-round plan

| Round | Goal | Ships |
|---|---|---|
| **R108** | RoleMode foundation | `roleModes.ts` + `useRoleMode` + `auth.ts` extension + `app/profile/mode.tsx` + `featureVisibility.ts` matrix + tests. **Visibility matrix 적용 only — no new feature**. |
| **R109** | KMLE 모의고사 v0 | `app/exam/kmle/*` + 5년치 시드 (kuksiwon 공개분만, 1 분과 = internal medicine 부터). FSRS 통합 (틀린 문제 → SR 카드). **본과생 user 90% 가 이거 보러 옴**. |
| **R110** | PubMed citation mgr | `app/research/citations.tsx` + RIS export. **Researcher 모드 가시성 ↑**. Effort=S 라 R109 와 병렬 가능. |
| **R111** | KMLE 시드 확장 + EN01 streak | 5 분과 모두 (medicine/surgery/peds/obgy/preventive). EN01 streak 의 KMLE-aware 버전 ("KMLE D-180" 카운트다운 widget). |
| **R112** | 술기 simulator v0 | `app/skills/*` + 5 핵심 술기 (PIVC/Foley/ABGA/CPR/NG). 인턴 모드 promoted. |
| **R113** | Case archive v0 | `app/cases/*` + anonymizer + R1-R4 분과별 template. clinical-validator 사인오프 게이트. |
| **R114** | Teaching builder + OSCE v0 | `app/teaching/*` + KAMS partnership 협의 결과 따라 5-10 OSCE station 시드. |
| **R115** | Top-bar quick switcher | ROLE × DEPT × HOSPITAL 3축 quick toggle. v1.0 polish. |

### 6.3 왜 R108 이 무조건 첫 번째여야 하나

R109-R114 의 모든 feature 가 **visibility matrix 가 정의되지 않으면 어디 띄울지 결정 불가**. R108 은 *feature 추가 X* / *visibility infrastructure ship* — "프레임 먼저, 그림 나중" 원칙.

R108 single-ship checklist:
- [x] roleModes.ts + RoleMode type + ROLE_PRESETS (5 entries, mirror DepartmentPreset 구조)
- [x] segmentToRole(seg) — backward compat
- [x] auth.ts version 2→3 + migration + setRole action
- [x] useRoleMode hook + (optional) useRoleAndDept combined hook
- [x] featureVisibility.ts (17 × 5 matrix + visibilityOf)
- [x] app/profile/mode.tsx (specialty.tsx 패턴)
- [x] Onboarding: physician tier 진입 시 step "인턴/레지던트/교수님 중 선택"
- [x] Tests: roleModes.test, featureVisibility.test, profile/mode.test, migration test
- [x] No new visible feature — 기존 9 dept preset / 9 segment / 3 license tier 와 모두 동작

### 6.4 Ship-first 추천: **R109 KMLE 모의고사**

R108 다음 가장 큰 user value 단일 deliverable.

**왜**:
1. **Largest user base** — 본과생 + 인턴 (KMLE 1년 prep) + R1-R2 (USMLE 보는 case) 합치면 65%+.
2. **Critical milestone** — KMLE = 본과 4학년의 단일 대형 milestone. 1월 시험. 본과생 페르소나 (USER_PERSONAS_KR.md §1) 의 미충족 요구 #5 = KMLE-가이드라인 mapping.
3. **SaMD safe** — 교육 콘텐츠. `recommendationKo: never` contract 자연 충족.
4. **FSRS 시너지** — EDU01 (이미 ship) + EDU02 (ship 됨) 위에 자연스럽게 layer. "어제 풀어서 틀린 KMLE 문제가 오늘 SR 카드로". *어떤 경쟁사도 X*.
5. **Partnership leverage** — 시험원 협의가 안 되어도 *공개 기출* 만으로 충분 (5년치 × 5 분과 ≈ 2,500 문항). Phase 1.5 에 시험원 partnership 협의.
6. **Effort moderate** — L (3-4주) 이지만 시드 데이터 확보가 boutique 작업 (content-curator 1인 + 의대생 1-2인 검수자).

### 6.5 Backward-compat-safe order 검증

각 라운드 ship 후 *기존 모든 동작 깨지지 않음* 보증:

| Round | 이전 user 가 영향받나? | Migration 자동? | Roll-back 가능? |
|---|---|---|---|
| R108 | role=undefined → segmentToRole derive | Yes (auth.ts onRehydrateStorage) | Yes (matrix → fallback to segment) |
| R109 | exam 메뉴 추가만, 기존 메뉴 변경 X | N/A | Yes (URL 직접 진입 X) |
| R110 | research.tsx 의 'save' 버튼만 추가 | N/A | Yes |
| R111-R114 | 각각 새 화면 추가 only | N/A | Yes |
| R115 | top-bar UI 추가만 | N/A | Yes (toggle off) |

기존 9 dept preset 사용자, 9 segment 사용자, 3 license tier 사용자 모두 전혀 영향 없음.

---

## 7. Risk Register (전체)

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| MS-R01 | RoleMode 5 + DEPT 9 + License 3 곱셈 cell 너무 많음 → maintenance 부담 | Med | Med | matrix lookup 단일 함수 (visibilityOf), 17 × 5 = 85 cell, 매트릭스 한 파일 |
| MS-R02 | 사용자가 license 안 되어 있는데 attending 로 자기보고 (사칭) | High | Low | UI label only — 카드 본문/score/SaMD contract 동일. Audit log only. |
| MS-R03 | KMLE 시드 데이터 저작권 모호 (시험원 정책 변경) | Med | High | 공개 기출 only + 저자 명시 + 출처 / 정책 변경 시 즉시 폐기 자동화 |
| MS-R04 | 술기 simulator 가 환자 처치 가이드로 misuse | Med | High | 매 화면 disclaimer + supervisor 지시 footer. Round-108 단계에서 컴파일 타임 검증 (action verb linter) |
| MS-R05 | Case archive PIPA k-anonymity 부족 → 환자 식별 위험 | Med | High | identifiabilityRisk score, 공유 차단, 자동 PII scrub + manual review |
| MS-R06 | Teaching builder UGC moderation 부담 | Low (small base) | Med | scope=private default, public publish 는 attending tier 인증 + reviewer queue |
| MS-R07 | Top-bar quick switcher (R115) UI 복잡도 | Med | Med | v1.0 ship 안 함. profile menu only 로 v1.0 검증, 사용자 인터뷰 후 v1.5 |
| MS-R08 | Mode switch 시 home 재페인트 flash | Low | Low | useDepartmentPreset 와 동일 패턴 — zustand reactive, 200ms 이내 |
| MS-R09 | 기존 segment-based gate (Learn 탭) 와 RoleMode 충돌 | Med | Med | segmentToRole 으로 backward map, _hasHydrated wait, A11Y_TOUCH_TARGETS.md 회귀 테스트 |
| MS-R10 | i18n — RoleMode 라벨 한·영 일관성 | Low | Low | tokens.css + i18n/strings.ts 패턴 재사용 |

---

## 8. Open Questions (해결 필요)

- **OQ-MS-1**: KMLE 공개 기출 actual scope — 보건의료인국가시험원이 *얼마까지 publish 하나*? 5년치 시드 가능 여부 검증 (content-curator 작업, 2026-05 후반).
- **OQ-MS-2**: `fellow` segment → `resident` 매핑 — fellow 본인이 attending 으로 보길 원하면? user manual override 충분한가, 아니면 별도 RoleMode 6번째 추가?
- **OQ-MS-3**: 인턴/레지던트/교수님 단계는 license tier 가 detailed verify 안 함 — 사칭 audit 정책 어디까지? (compliance-officer 의견 필요)
- **OQ-MS-4**: KAMS / 시험원 partnership timeline — KMLE 시드 v1 (공개 기출만) → v2 (partnership 시드) 전환 시점.
- **OQ-MS-5**: 술기 video link external (YouTube) 의 학회 공식 채널 list — KSC / KSS / KAMS 술기 영상 채널 확정 필요.
- **OQ-MS-6**: Case archive 의 hospital workspace publish (HM04 RLS) — 분과 case 가 hospital tip card 와 conflict 시 우선순위 (HOSPITAL_MODES.md HM-R12 와 연결).
- **OQ-MS-7**: Teaching mode 의 OSCE 자동 채점 — rubric 자동 비교 ML model 사용 vs 사용자 self-assess 만? (SaMD risk 분석 필요)

---

## 9. Architecture Diagram

```
                    ┌─────────────────────────────────────────────┐
                    │       DemoUser (auth.ts)                    │
                    │  segment: Segment (9)                       │
                    │  role:    RoleMode (5)  ← NEW R108          │
                    │  department: DepartmentCode (9)             │
                    │  hospital:   HospitalCode (6)               │
                    │  licenseTier: LicenseTier (3)               │
                    └─────────────────────────────────────────────┘
                              │              │              │
                              ▼              ▼              ▼
                ┌───────────────────┐  ┌──────────────┐  ┌────────────┐
                │ useRoleMode()     │  │ useDept...   │  │ useHospital│
                │ NEW R108          │  │ Preset()     │  │ Config()   │
                └───────────────────┘  └──────────────┘  └────────────┘
                              │              │              │
                              └──────────────┴──────────────┘
                                             │
                                             ▼
                          ┌────────────────────────────────┐
                          │ visibilityOf(role, feature)    │
                          │ 17 features × 5 modes matrix   │
                          │ NEW R108                       │
                          └────────────────────────────────┘
                                             │
                  ┌──────────────────────────┼──────────────────────────┐
                  ▼                          ▼                          ▼
         ┌────────────────┐         ┌────────────────┐         ┌────────────────┐
         │ home/(tabs)    │         │ profile menu   │         │ feature gates  │
         │ promoted UI    │         │ recommended    │         │ HM01 license   │
         └────────────────┘         └────────────────┘         └────────────────┘
                                             │
                                             ▼
                          ┌────────────────────────────────┐
                          │  R109-R115 Experimental:       │
                          │  • exam/kmle (student)         │
                          │  • research/citations (resrch) │
                          │  • skills/[proc] (intern)      │
                          │  • cases (resident)            │
                          │  • teaching/* (attending)      │
                          └────────────────────────────────┘
```

---

## 10. Sources

### 1차 (코드)
1. [`mobile/src/data/departmentPresets.ts`](../../mobile/src/data/departmentPresets.ts) — HM03 9 preset (round-85)
2. [`mobile/src/stores/auth.ts`](../../mobile/src/stores/auth.ts) — DemoUser, Segment, LicenseTier (HM01)
3. [`mobile/src/lib/useDepartmentPreset.ts`](../../mobile/src/lib/useDepartmentPreset.ts) — HM03 hook
4. [`mobile/src/stores/hospitalConfig.ts`](../../mobile/src/stores/hospitalConfig.ts) — HM02 6 hospital config (round-84)
5. [`mobile/app/(tabs)/index.tsx`](../../mobile/app/(tabs)/index.tsx) — Home screen with quickActionsForSegment
6. [`mobile/src/stores/srCards.ts`](../../mobile/src/stores/srCards.ts) — EDU01 FSRS + EN01 streak
7. [`mobile/app/profile/specialty.tsx`](../../mobile/app/profile/specialty.tsx) — pattern reference for mode.tsx
8. [`features.json`](../../features.json) — F210/F230/F250/F340 + EDU01/EDU02 + EN01/EN02 + HM01-04 + HO01-04 + PG01-02 + C2

### 2차 (리서치 문서)
9. [`docs/research/HOSPITAL_MODES.md`](./HOSPITAL_MODES.md) — 9 dept preset 결정 근거
10. [`docs/research/USER_PERSONAS_KR.md`](./USER_PERSONAS_KR.md) — 4 persona × 미충족 요구 (특히 §1 PK + §2 Intern + §3 Resident + §4 Attending)
11. [`docs/research/ROADMAP_2026.md`](./ROADMAP_2026.md) — Sprint 0 / 1 / 2 plan, "5 리포트 convergence"
12. [`docs/research/HANDOFF_TRANSFER.md`](./HANDOFF_TRANSFER.md) — HO01-04 결정 근거
13. [`docs/research/PAGING_CALL.md`](./PAGING_CALL.md) — PG01-02 결정 근거
14. [`docs/research/COMPETITORS_EDUCATION.md`](./COMPETITORS_EDUCATION.md) — KMLE 경쟁 (메가MD, 퍼스트, 닥스터디)
15. [`docs/GUIDELINE_LICENSE_TIERS.md`](../GUIDELINE_LICENSE_TIERS.md) — 3-tier license 정책

### 3차 (외부 / 정책)
16. [보건의료인국가시험원 (kuksiwon.or.kr)](https://www.kuksiwon.or.kr/) — KMLE 공개 기출 정책
17. [KMA 면허신고센터](https://doc-lic.kma.org/) — physician verification (HM01)
18. [KAMS 한국의학교육평가원](https://www.kimee.or.kr/) — OSCE template potential partnership
19. [한국의학회 KAMS](https://www.kams.or.kr/) — guideline catalog + 학회 partnership
20. [KSC 대한심장학회](https://www.kosc.or.kr/) · [KSS 대한뇌졸중학회](https://www.stroke.or.kr/) · [KAPS 소아외과학회](https://aps-journal.org/) — STEMI/Stroke/Pediatric guideline references
21. [PubMed E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25500/) — researcher mode citation export
22. [FSRS 알고리즘](https://github.com/open-spaced-repetition/fsrs4anki) — EDU01 base
23. [Doximity verification flow](https://support.doximity.com/hc/en-us/articles/24772213507731) — physician credentialing 패턴 (HM01 reference)

### 4차 (정책 가드)
24. [`docs/LEGAL.md`](../LEGAL.md) §5 — PR 체크리스트 (저작권 / SaMD / 면책)
25. [PIPA 23조](https://www.law.go.kr/법령/개인정보보호법/제23조) — 민감정보 처리 (license verification)
26. [의료법 시행령 제24조](https://www.law.go.kr/법령/의료법시행령) — 의료기기 vs 비의료기기 경계

---

## 11. Decision Summary (1 page)

**Mode system 5 결정**:

1. **ROLE × DEPARTMENT 직교** — 5 RoleMode (researcher/student/intern/resident/attending) × 9 DepartmentCode. 합집합 우선 home layout.
2. **`auth.ts` 안에 role 필드 추가** — 새 store X. `_hasHydrated` race 회피. v2 → v3 migration with `segmentToRole(segment)` derivation.
3. **17 × 5 visibility matrix** — `featureVisibility.ts` 단일 lookup. promoted / visible / hidden / gated 4 등급. 매 home / profile / tab layout 에서 호출.
4. **Mode switcher** — `app/profile/mode.tsx` (specialty.tsx 패턴 1:1). v1.0 = profile menu only. Top-bar quick switcher 는 v1.5 (R115+).
5. **Ship order R108 → R115** — R108 foundation only (no feature). R109 KMLE 모의고사 (largest user value, lowest risk). R110-R114 차례로. R115 top-bar.

**가장 중요한 가드레일**:
- ROLE 변경 = home/UI visibility 만 영향. 가이드라인 본문 / score 출력 / SaMD contract 동일.
- License 가 role 을 강제하지 않음 (자기보고). 사칭 risk = audit log only.
- 새 5 features 모두 `recommendationKo: never` 컨트랙트 유지. 술기/case archive 는 *교육* / *기록* 자료, 환자 의사결정 X.

---

# English Translation Summary

## TL;DR (English)

This document designs a 5-mode persona system layered orthogonally over the existing 9-department HM03 preset (round-85), integrating with HM01 (license tier) and HM02 (hospital config).

**Key decisions**:
1. **Orthogonal model** — `RoleMode` (5: researcher/student/intern/resident/attending) is separate from `DepartmentCode` (9). Both nullable, both user-mutable. Home layout = role-promoted top section + dept-driven quick actions.
2. **Backward compat** — Existing `Segment` (9 values) preserved; `RoleMode` is derived via `segmentToRole(seg)` for legacy users. No DB migration.
3. **License × role** — `LicenseTier` (visitor/student/physician) maps softly to RoleMode. Visitor → researcher/student read-only. Student tier → 본과생 default. Physician tier → user self-reports intern/resident/attending.
4. **Mode switcher** — New `app/profile/mode.tsx` mirrors specialty.tsx pattern. Top-bar quick switcher deferred to v1.5.
5. **Ship order** — R108 foundation (no new features), then R109 KMLE mock exam (highest user value, lowest SaMD risk), R110 PubMed citation manager (lowest effort), R112 skill simulator, R113 case archive, R114 teaching/OSCE builder, R115 top-bar switcher.

**Visibility matrix**: 17 features × 5 modes, lookup via `visibilityOf(role, feature)` returns `promoted | visible | hidden | gated`.

**Guardrails**: Role changes only affect UI visibility. Guideline content, score output, and the SaMD-safe `recommendationKo: never` contract remain identical across all modes.
