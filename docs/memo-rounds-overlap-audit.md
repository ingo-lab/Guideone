# Memo ↔ Rounds Overlap Audit

## Surface inventory

| Surface | File | Store | Storage | Mental model |
|---|---|---|---|---|
| **회진 메모 (인라인)** | `app/rounds/patient/[id].tsx` L802–873 | `useRoundsStore` → `RoundsPatient.notes[]` (`RoundsNote`) | secureStorage (expo-secure-store) | 회진 중 환자별 즉석 기록. 이 화면 안에서만 읽힘. |
| **회진 plan 필드** | `src/features/rounds/types.ts` L157 | `useRoundsStore` → `RoundsPatient.plan` (string?) | secureStorage | 같은 화면 내 또 다른 텍스트 필드. `RoundsNote[]`와 중복 역할. 현재 Phase 0 "보조 필드" 라고 선언됐으나 UI에 노출 안 됨 — 유령 필드. |
| **회진 기록 (케이스 메모)** | `app/rounds/end.tsx` L145–156 | `useCaseNotesStore` (caseType='rounds') | AsyncStorage | 회진 종료 시 자동 생성. `/notes` 탭의 "회진 기록" 필터로 표시됨. 내용은 per-patient 체크리스트 진행률 요약 + 가이드라인 lookup links. |
| **케이스 메모 (임상 메모)** | `app/(tabs)/notes/index.tsx`, `app/(tabs)/notes/[id].tsx` | `useCaseNotesStore` (caseType≠'rounds') | AsyncStorage | 자유 형식 임상 노트. 케이스 alias + 분과 + 링크 + follow-up. 계산기/점수 결과로 prefilledFrom 설정 가능. |
| **OPD 카드 메모** | `src/ui/organisms/OpdQuickCard.tsx` | `useOpdNotesStore` (key: guidelineId) | AsyncStorage | 가이드라인 단위 메모. 1000자 제한. 외래 카드 화면 안에서만 입력/표시. |
| **퇴원 요약** | `app/notes/discharge-summary.tsx` | `useDischargeStore` | AsyncStorage (별도 store) | 8-섹션 구조화 문서. 입원/퇴원 날짜 + 병동 + 환자별칭 포함. Markdown 내보내기 지원. |
| **노트 템플릿 (초안)** | `app/notes/templates/[templateId].tsx` | `useNotesTemplatesStore` | AsyncStorage | 회진/문진/동의서/노트 템플릿 기반 양식. 케이스 메모와 무관한 별도 store. `caseType` 없음. |
| **Follow-up 큐** | `app/notes/followups.tsx` | `useFollowupStore` (key: noteId) | secureStorage | 케이스 메모에 연결된 날짜 기반 팔로업 항목. `FollowupNote.patientLabel` = alias. |
| **EMR 메모** | `app/notes/from-emr/[id].tsx` | `useCaseNotesStore` (prefilledFrom='emr') | AsyncStorage | EMR 촬영→익명화→가이드라인 매칭 결과. caseNotes store에 prefilledFrom 플래그로 구분. |
| **노트 코멘트 (커뮤니티)** | `src/stores/noteComments.ts` | `useNoteCommentsStore` | AsyncStorage | 커뮤니티 seed notes에 달린 유저 코멘트. 임상 메모와 완전히 다른 도메인이지만 store 이름에 "note"가 포함. |

---

## Identified overlaps

### Overlap 1: 회진 인라인 메모 vs 회진 종료 케이스 메모 — 이중 저장 구조

- **A**: `RoundsPatient.notes[]` (store: `useRoundsStore`, secureStorage) — 회진 중 patient/[id] 화면에서 입력
- **B**: `CaseNote` with `caseType='rounds'` (store: `useCaseNotesStore`, AsyncStorage) — 회진 종료 시 자동 생성

증상: A의 메모 내용이 B에 포함되지 않는다. 회진 종료 자동 노트는 체크리스트 진행률 요약만 포함하고 `RoundsNote.content` 텍스트는 누락된다. 사용자가 회진 중 "오늘 소견 입력..." 에 내용을 썼는데 종료 후 메모 탭에서 해당 내용을 찾을 수 없는 UX 단절이 발생.

추천 수정: 회진 종료 자동 노트 생성 로직(`end.tsx` L137–156)에서 `patients`의 `notes[]` 텍스트를 body에 포함시키거나, 최소한 UI 레이블로 "회진 중 메모는 회진 모드 내에서만 확인 가능합니다"를 안내.

---

### Overlap 2: `RoundsPatient.plan` (ghost field) vs `RoundsPatient.notes[]`

- **A**: `RoundsPatient.plan?: string` — `types.ts` L157 선언, "Free-text plan note. Supplement to structured checklist"
- **B**: `RoundsPatient.notes: RoundsNote[]` — 실제 UI에서 사용하는 메모

증상: `plan` 필드는 타입 선언에 있고 `updatePatient` 에서 지원 안 됨(UI 없음). 백엔드 PATCH에서는 `plan` 파라미터로 전송(`patient/[id].tsx` L208). 즉 UI에서 입력된 메모(`notes[]`)가 백엔드로는 `plan`으로 전송되고, 로컬에는 `notes[]`로 저장되는 분열이 있음.

추천 수정: `plan` 필드를 공식 폐기(deprecated 마킹)하거나 `notes[]` 첫 항목의 content를 PATCH body의 plan으로 매핑하는 어댑터를 명시적으로 문서화.

---

### Overlap 3: `tab.notes` i18n 키가 "메모"로 되어 있어 3개의 완전히 다른 surface를 모두 가리킴

- `tab.notes` = "메모" → `/notes` 탭 (케이스 메모 + 회진 기록 + follow-up 통합 허브)
- `opd.section.note` = "환자 메모" → OPD 카드 내 메모 (guidelineId-scoped)
- 회진 화면의 Eyebrow 라벨 = "메모" (hardcode, L842 `patient/[id].tsx`)

증상: 3개의 다른 저장소, 다른 scope, 다른 entry point가 모두 "메모"라는 같은 레이블을 쓴다. 사용자가 "메모를 어디서 찾아야 하지?"라는 혼란을 겪을 수 있음. 특히 OPD 메모를 케이스 메모 탭에서 찾으려는 패턴이 발생.

추천 수정: i18n 레이블을 surface별로 구체화 (아래 taxonomy 참고).

---

### Overlap 4: `caseType` 필드에 'rounds' 값이 있지만 `/notes` 필터 UX가 불명확

- `useCaseNotesStore`의 `CaseNote.caseType` = `'encounter' | 'rounds' | 'differential' | 'reading'`
- `/notes/index.tsx`에서 `'rounds'` 필터 chip이 "회진 기록"으로 표시되지만 사용자가 직접 입력하는 메모와 자동 생성 회진 요약이 같은 bucket에 섞임

증상: 회진 종료 시 자동 생성된 요약이 수동으로 생성한 `encounter` 타입 노트들 사이에서 구분 없이 나열됨. "회진 기록"이라는 필터가 자동/수동 혼합이라 신뢰도가 낮음.

추천 수정: `caseType: 'rounds'`를 auto-generated 전용으로 reserved하고 UI에서 "자동 요약" 배지를 붙이거나, 사용자가 회진 중 입력한 노트에는 별도 `caseType: 'encounter'` 를 부여.

---

### Overlap 5: `noteComments` store 이름이 임상 메모 stores와 혼동 가능

- `useNoteCommentsStore` → 커뮤니티 seed notes의 리뷰/코멘트
- `useCaseNotesStore` → 임상 케이스 메모
- `useNotesTemplatesStore` → 노트 양식 초안

증상: 이름만 보면 같은 도메인처럼 보이지만 완전히 다른 사용 사례. 특히 `noteComments.ts`에 `looksLikePhi()` 함수가 별도로 정의되어 있어 `caseNotes.ts`의 동일 함수와 코드 중복.

추천 수정: `useNoteCommentsStore` → `useCommunityCommentsStore`로 rename (medium priority).

---

## Proposed taxonomy (5가지 명확한 개념)

| 개념 | 한국어 레이블 | 영어 레이블 | Scope | Store | Entry point |
|---|---|---|---|---|---|
| **회진 즉석 메모** | 회진 메모 | Rounds note | 환자 1명 × 회진 세션 | `useRoundsStore` → `RoundsPatient.notes[]` | `/rounds/patient/[id]` |
| **케이스 기록** | 케이스 기록 | Case record | 케이스 alias (patient-agnostic) | `useCaseNotesStore` (caseType='encounter') | `/(tabs)/notes/[id]` |
| **회진 요약** | 회진 요약 | Rounds summary | 1회진 세션 전체 | `useCaseNotesStore` (caseType='rounds', auto) | 자동 생성, `/(tabs)/notes` 필터 |
| **외래 메모** | 외래 메모 | OPD note | 가이드라인 1개 | `useOpdNotesStore` | OPD 카드 화면 |
| **퇴원 요약** | 퇴원 요약 | Discharge summary | 환자 입원 에피소드 | `useDischargeStore` | `/notes/discharge-summary` |

Follow-up, 노트 템플릿, EMR 메모는 위 5개에 종속/연결되는 보조 개념.

---

## Incremental fix plan (priority order)

1. **[P0 - 이번 라운드] i18n: `tab.notes` "메모" → "케이스 기록"** — 탭 레이블이 surface를 정확하게 묘사해야 함. 1줄 변경.
2. **[P0 - 이번 라운드] i18n: `opd.section.note` "환자 메모" → "외래 메모"** — OPD 카드 메모와 케이스 메모 탭 분리. 1줄 변경.
3. **[P0 - 이번 라운드] rounds/patient/[id].tsx: Eyebrow "메모" → "회진 메모"** — 회진 화면 내 메모 섹션 레이블 구체화. hardcode string 1줄 변경 + EN 지원.
4. **[P1 - 다음 라운드] `RoundsPatient.plan` 유령 필드 deprecated 마킹** — JSDoc에 `@deprecated` 추가 + 백엔드 PATCH 어댑터를 `notes[0]?.content`로 명시. 타입 변경 없음.
5. **[P1 - 다음 라운드] 회진 종료 자동 노트에 `notes[]` 텍스트 포함** — `end.tsx` `_createRoundsNote()`에서 `p.notes.map(n => n.content)` body에 append.
6. **[P2 - 이후] `useNoteCommentsStore` → `useCommunityCommentsStore` rename** — 파일명 + import 일괄 변경. `looksLikePhi` 중복 제거 후 `aliasGuard` 것을 import.
7. **[P2 - 이후] 회진 자동 요약 노트에 "자동 요약" 배지 추가** — `caseType='rounds'` 노트 카드에 visual 구분자.

---

## Fixes applied this round

### Fix 1: `tab.notes` "메모" → "케이스 기록"
- **File**: `mobile/src/i18n/strings.ts`
- **Change**: `'tab.notes': { ko: '메모', en: 'Notes' }` → `{ ko: '케이스 기록', en: 'Case records' }`

### Fix 2: `opd.section.note` "환자 메모" → "외래 메모"
- **File**: `mobile/src/i18n/strings.ts`
- **Change**: `'opd.section.note': { ko: '환자 메모', ... }` → `{ ko: '외래 메모', en: 'OPD note' }`

### Fix 3: `rounds/patient/[id].tsx` Eyebrow 레이블 "메모" → "회진 메모"
- **File**: `mobile/app/rounds/patient/[id].tsx`
- **Change**: L818 `<Eyebrow>메모 {patient.notes.length}건</Eyebrow>` — Eyebrow 레이블 구체화
- L842 `<Eyebrow>메모</Eyebrow>` — 입력 섹션 레이블 구체화

### Tests added
- `mobile/src/stores/__tests__/memoTaxonomy.disambiguation.test.ts` — store key + label 검증

### TS strict status
- 0 errors expected (string literal changes only, no type mutations)
