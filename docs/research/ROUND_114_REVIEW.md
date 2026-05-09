# Round 114 — Rounds Mode Code Review

**Reviewer**: code-reviewer (Atelier+ agent)
**Commit**: `001e335` (main)
**Scope**: 27 new files, 4609 lines, 121 new tests; mobile-dev agent의 Phase 0 implementation
**Review focus** (~30분): aliasGuard, lifecycle, store, diagnosisGuidelineMap, QuickGuidelineLookup, /rounds/patient/[id]
**Date**: 2026-05-10

---

## 1. Summary verdict

⚠️ **ship-with-fixes** — 핵심 PHI 가드 + lifecycle 골격은 잘 짜여 있고 F120/F250 grep도 통과하지만, 다음 3개의 P0 버그가 실제 사용 환경에서 즉시 드러난다. 시연 베타 전 반드시 fix.

핵심 결함:
1. **`SAFE_PHRASES` 칩 ↔ `isPhiSafeAlias` 자기모순** — 첫 칩 "안정"이 PHI로 reject 됨 (실측 18개 중 3개 fail)
2. **PIPA §23 30일 hard purge가 실제로는 호출되지 않음** — `runRoundsCleanup` 정의만 있고 어디서도 import/call 없음
3. **F350 ESLint 룰이 새 디렉토리에 적용 안 됨** — `app/rounds/**`, `src/features/rounds/**`가 4개 룰 글롭에 누락

부수적인 P1: redactPhi non-global regex로 다중 PHI 일부만 redact, 한글 비-top30 성씨 통과, 점선 없는 RRN/phone 통과.

전반적으로 mobile-dev agent의 골격 설계 (atomic decomposition, 면책 마운트 패턴, types 분리, 테스트 121건)는 매우 견고. 위 3개 P0를 수정하면 Phase 0 시연용으로 충분히 ship 가능.

---

## 2. P0 issues (반드시 fix)

### P0-1. SAFE_PHRASES 칩이 PHI guard에 reject 됨

- **파일**: `mobile/src/ui/molecules/PhraseChips.tsx:21` + `mobile/src/features/rounds/aliasGuard.ts:40-41` + `mobile/app/rounds/patient/[id].tsx:110-129`
- **위험도**: correctness (UX-fatal)
- **재현**: 환자 디테일 화면 → "안정" 칩 탭 → 메모 입력란에 "안정" 추가됨 → "저장" 누름 → `handleSaveMemo`가 `isPhiSafeAlias("안정")` 호출 → `KOREAN_NAME_RE` 매치 (안 + 정) → false 반환 → "개인정보 감지" Alert 표시. 실제 PHI가 아닌데 막힘.
- **실측 결과** (probe script):
  ```
  FAIL "안정"           <- 안 surname + 1 char given
  FAIL "Mental 안정"
  FAIL "Vital sign 안정"
  ```
  18개 SAFE_PHRASES 중 3개가 PHI 가드를 통과하지 못함.
- **권장 fix**: 두 가지 옵션 중 택1.
  1. `aliasGuard.ts:41` KOREAN_NAME_RE에서 `[가-힣]{1,2}` 의 `{1,2}`를 `{2,3}`로 변경 — 한국어 본 이름은 거의 항상 2-3자. "안정", "강남", "오리온" 같은 1-2자 흔한 단어 false positive 제거. (단 "박민" 같은 흥미로운 변종 발생 가능 — 보수적으로 valid name 으로 간주.)
  2. `addNote`/메모 경로에서는 `isPhiSafeAlias`를 사용하지 말고 별도 `isPhiSafeMemo` 함수 만들기. 메모는 RRN/phone/MRN/긴 한글만 막고, 짧은 단일 단어 매치는 무시.
- **권장**: 옵션 1. 메모와 alias 모두 같은 가드를 쓰는 단순함은 보존하면서 false positive 80%가 사라짐.

### P0-2. PIPA §23 30일 hard purge가 실제 호출되지 않음

- **파일**: `mobile/src/features/rounds/store.ts:379` (`runRoundsCleanup`)
- **위험도**: data-loss + legal (PIPA §23 위반)
- **재현**: `grep -rn "runRoundsCleanup" mobile/`의 결과:
  ```
  store.ts:379  export function runRoundsCleanup() ...
  ```
  정의 1건, 호출 0건. `app/_layout.tsx`에는 `useSrCardsStore.getState().weeklyTokenGrant()` 같은 다른 cleanup hook은 있지만 `runRoundsCleanup`은 없음. 결과: 30일 지난 세션은 영원히 storage에 남는다 — PIPA §23 위반.
- **권장 fix**: `app/_layout.tsx:106-110`의 `useEffect`에 다음 라인 추가:
  ```tsx
  import { runRoundsCleanup } from '@/features/rounds/store';
  // ...
  useEffect(() => {
    runRoundsCleanup();
  }, []);
  ```
  또한 `__tests__/store.test.ts`에 `runRoundsCleanup` integration 테스트 1건 추가 (현재 `purgeOldSessions` 단위 테스트만 있고 `runRoundsCleanup` wrapper에 대한 wiring 검증이 없음).

### P0-3. F350 ESLint 룰이 rounds 디렉토리에 적용 안 됨

- **파일**: `mobile/eslint.config.js:28-85` (4개 룰의 `files` 글롭)
- **위험도**: security (regression risk)
- **재현**: `eslint.config.js`의 모든 룰 글롭은 `score/`, `checklist/`, `calc/`, `cards/`, `notes/`만 참조. `app/rounds/**`와 `src/features/rounds/**`는 어디에도 없음. 결과: 향후 누군가 rounds 코드에 "처방함", "시행하세요" 같은 SaMD-trigger 단어를 넣어도 `npm run lint`가 잡지 못한다. CLAUDE.md "F350 ESLint 4룰" 가드 위반.
- **권장 fix**: `eslint.config.js`의 F250 글롭 (lines 28-39)과 F350 require-disclaimer 글롭 (lines 42-55)에 다음 추가:
  ```js
  files: [
    'src/features/score/**/*.{ts,tsx}',
    // ...
    'src/features/rounds/**/*.{ts,tsx}',
    'app/rounds/**/*.{ts,tsx}',
    'src/ui/molecules/QuickGuidelineLookup.{ts,tsx}',
    'src/ui/molecules/PhraseChips.{ts,tsx}',
    'src/ui/molecules/RoundsCheckList.{ts,tsx}',
  ],
  ```
  PhraseChips는 특히 중요 — 새 phrase 추가 시 자동 검증 필요. 추가 후 `npm run lint`로 회귀 없음 확인.

---

## 3. P1 improvements (다음 round)

### P1-1. `redactPhi` non-global regex — 다중 PHI 부분만 redact

- **파일**: `mobile/src/features/rounds/aliasGuard.ts:98-108`
- **위험도**: data-leak (mitigated by isPhiSafeAlias가 먼저 reject)
- **재현**: probe 결과
  ```
  redactPhi('홍길동 김민준 010-1234-5678 010-9999-8888')
    -> '[이름-삭제] 김민준 [연락처-삭제] 010-9999-8888'
  ```
  2개 이름 중 1개만, 2개 phone 중 1개만 redact. 주석 "last-resort safety net"의 의도와 다름.
- **권장 fix**: 모든 redaction regex에 `/g` 플래그 추가. 또는 `String.prototype.replaceAll` 사용.

### P1-2. KOREAN_NAME_RE — top 30 외 성씨 통과

- **파일**: `mobile/src/features/rounds/aliasGuard.ts:40-41`
- **위험도**: PHI false negative
- **재현**: probe 결과 — "하동현", "구본근", "심영수", "주성호" 모두 SAFE 통과.
- **권장 fix**: 한국 통계청 2024 기준 top 100 성씨 또는 unicode 범위 기반 휴리스틱으로 확장. PHI guard test 에 보수적 fallback (의심 시 reject) 추가 검토.

### P1-3. 점선 없는 RRN / phone 통과

- **파일**: `mobile/src/features/rounds/aliasGuard.ts:43-47`
- **위험도**: PHI false negative (실제 사용자가 자주 점선 없이 입력)
- **재현**:
  ```
  isPhiSafeAlias("01099998888")    -> SAFE  (11자리 → MRN_RE 7-10자리 회피)
  isPhiSafeAlias("9001011234567")  -> SAFE  (13자리 → MRN_RE 회피)
  ```
- **권장 fix**: `MRN_RE`를 `\d{7,13}` (또는 11/13 분리 패턴)으로 확장. 또는 별도 `RRN_NO_DASH_RE = /\d{6}\d{7}/`, `PHONE_NO_DASH_RE = /01\d\d{4}\d{4}/` 추가.

### P1-4. `tookMs` 계산이 의미 없음

- **파일**: `mobile/src/ui/molecules/QuickGuidelineLookup.tsx:119,128`
- **위험도**: stats correctness
- **재현**: `startMs`와 `Date.now() - startMs`가 같은 함수의 동기 라인에서 계산됨. `tookMs`는 항상 0-1ms. 사용자가 가이드라인 페이지에서 보낸 시간이 아니라 `recordLookup` 객체 빌드 시간임.
- **권장 fix**: WebBrowser dismissal callback에서 종료 시각 기록. 또는 PHI에 `tookMs` 필드 자체를 삭제하고 Phase 1 (tab visibility API 가능 시) 까지 보류. 현재 데이터는 무의미.

### P1-5. `recordLookup`이 browser open 전에 호출됨

- **파일**: `mobile/src/ui/molecules/QuickGuidelineLookup.tsx:120-129`
- **위험도**: stats correctness
- **재현**: `recordLookup` 후에 `WebBrowser.openBrowserAsync`. 브라우저 오픈 실패해도 lookup은 기록됨. SessionSummaryCard의 "조회한 가이드라인" 카운트가 실제 조회 안 된 lookup도 셈.
- **권장 fix**: `WebBrowser.openBrowserAsync` 성공 후에 recordLookup 호출. Score calc Alert 분기에서도 동일하게 사용자가 확인 후 기록.

### P1-6. `addNote` 세션 이미 종료된 경우 가드 없음

- **파일**: `mobile/src/features/rounds/store.ts:236-267`
- **위험도**: data integrity
- **재현**: 사용자가 patient detail 화면에서 메모 작성 중 다른 탭에서 endSession 발생 (rare but possible) → addNote는 status 체크 없이 patient에 note 추가 + session.totalMemos 증가. 종료된 세션이 다시 mutate 됨.
- **권장 fix**: `addNote`/`recordLookup`/`toggleChecklistItem` 시작부에 `if (session.status !== 'active') return null` 가드. 또는 patient detail 화면에서 isCompleted 시 input disable.

### P1-7. `endSession` UI flow의 "undo" 가 실제로 undo 안 함

- **파일**: `mobile/app/rounds/end.tsx:127-138`
- **위험도**: UX 거짓 표시
- **재현**: 주석에 명시되어 있지만 ("In full implementation this would revert"), 사용자가 "취소" 누르면 세션 status는 이미 'completed' 인 채 `/rounds/index`로 이동. 페이지에서는 "환자 리스트"로 돌아간 듯 보이지만 다시 종료 누를 수 없음 (endSession이 이미 호출됨).
- **권장 fix**: 옵션 (A) 진짜 undo — 새 store action `revertToActive` 추가; 옵션 (B) confirmEnd의 endSession 호출을 3초 timer 만료 후로 미루기 (timer 살아있는 동안은 status='active' 유지). 옵션 (B)가 단순. 현재 false UX 보다는 "종료 확인 버튼을 일관되게 만든다"가 정직.

### P1-8. `runRoundsCleanup` 호출 시 store rehydrate 타이밍 race

- **파일**: `mobile/src/features/rounds/store.ts:379-384`
- **위험도**: silent failure
- **재현**: Zustand persist 미들웨어는 AsyncStorage에서 비동기로 rehydrate. `runRoundsCleanup`을 `_layout.tsx`의 `useEffect`에서 즉시 호출하면 hydrate 전에 빈 store에 대해 0개 purge한 후 종료 — 30일 데이터는 그대로.
- **권장 fix**: `useRoundsStore.persist.onFinishHydration(() => runRoundsCleanup())` 사용 또는 `useEffect`에서 `useRoundsStore.persist.hasHydrated()` 체크 후 호출.

### P1-9. `expireIdleSessions`가 Background에서 호출되지 않음

- **파일**: `mobile/src/features/rounds/store.ts:307-329`
- **위험도**: 90분 soft expire가 사용자가 앱을 다시 열 때만 발생
- **재현**: 회진 시작 → 폰 잠그기 → 2시간 후 잠금 해제 → 앱은 active session으로 다시 로드 (timer 없음). 90분 expire는 "다음 앱 진입" 시점에만 발생.
- **권장 fix**: AppState 'active' 리스너를 root layout에 추가, 'active' 진입 시 `expireIdleSessions` 호출. 또는 `RoundsSessionHeader`의 30초 setInterval에서 매 tick마다 expire 체크. (현재 ticking은 단순 timer 갱신만)

### P1-10. 진단 → 가이드라인 매칭이 partial substring matching — 충돌

- **파일**: `mobile/src/features/rounds/diagnosisGuidelineMap.ts:233-241`
- **위험도**: correctness
- **재현**: 진단이 "DM2 with CKD stage 3"이면? `DIAGNOSIS_MAP` 순서대로 검사 → 폐렴 키워드 없음 → 심부전 ("HF", "CHF") 키워드도 없음 → CKD 매치 → 당뇨는 무시. 사용자는 두 가이드라인 모두 필요하지만 첫 매치만 반환.
- **권장 fix**: 매치된 모든 entry의 union을 반환하고 maxResults 적용. 또는 진단 input을 토큰 분리 후 각 토큰 별 매치.

---

## 4. P2 nice-to-have

- **`store.ts:46`**: `generateId`가 `lifecycle.ts:31`에 동일 함수 중복. `// kept local to avoid circular` 주석은 합리적이지만 `src/lib/uuid.ts`로 추출 후 양쪽 import가 더 깔끔. (이번 round는 OK.)
- **`store.ts:259-263`**: `state.patients.find` 호출이 `sessions.map` 매 iteration마다 실행됨. 세션 N개 * 환자 M개 = O(N×M). Phase 0 규모 (N<10) 에서는 무시 가능.
- **`types.ts:114`**: `RoundsLookup.patientId`는 patient 안에 nested되니 redundant. 향후 lookup 분리 저장 시 의미 있지만 지금은 noise.
- **`PhiWarningBanner.tsx:56`**: `eslint-disable-next-line react-hooks/exhaustive-deps` 사용 — `onDismiss` deps 누락. 의도일 수 있지만 주석 한 줄로 의도 설명 권장.
- **`RoundsSessionHeader.tsx:47`**: timer 30초 tick은 리렌더 타격 없는 수준이지만 `useState(Date.now())` 보다 `useRef + forceUpdate` 쓰면 prop equality 깰 일 없음.
- **`patient/[id].tsx:79`**: `eslint-disable-next-line react-hooks/exhaustive-deps`로 `getPatientsForSession` 누락 — Zustand selector이므로 stable이지만 explicit comment 권장.
- **`patient/[id].tsx:73`**: `params.sessionId ?? patient?.sessionId ?? getActiveSession()?.id ?? null` — fallback chain이 4단계. params 우선이 맞지만 patient.sessionId가 더 신뢰할 수 있는 source. 우선순위 재검토.
- **`diagnosisGuidelineMap.ts:250-259`**: `matchedDiagnosisLabel`이 매치/비매치 동일하게 원본 반환 — 함수 의미 애매. 매치 시만 반환하고 미매치 시 빈 문자열 반환이 의미 명확.
- **`end.tsx:144`**: `useEffect` cleanup이 `[]` deps에 의존 — 마운트/언마운트만 cleanup. confirmed 변경 시 timer 변경되지만 cleanup이 새 값에 동기화 안 됨. (실제로는 timers가 새로 생기지 않으므로 OK이지만 review 가독성 개선 여지.)

---

## 5. F250 / F120 / F350 / PHI / 저작권 가드 점검 결과

| 가드 | 결과 | 근거 |
|---|---|---|
| **F250 SaMD action verbs** | ✅ | `app/rounds/**`, `src/features/rounds/**`, 신규 molecules에서 grep "권고/시행/처방/투여" 0건. "진단"은 모두 명사 사용 (진단 입력, 진단 미설정, 진단 기준 — F250 ESLint 룰이 진단을 제외하므로 OK). 인접 표현 "필요" "검토" "참조" 만 사용. |
| **F120 disclaimer footer** | ✅ | 4개 신규 화면 (start, index, end, patient/[id]) 모두 `<DisclaimerFooter />` 마운트 확인. `(tabs)/index.tsx`는 인라인 disclaimer로 별도 처리 (preexisting). |
| **F350 ESLint 4룰** | ❌ | **P0-3 참조** — `eslint.config.js`의 4개 룰 글롭에 `app/rounds/**`, `src/features/rounds/**`, 신규 molecules 누락. 현재 룰 wiring으로는 회귀 방지 안 됨. |
| **PHI guard reject patterns** | ⚠️ | RRN dash, 010-XXXX-XXXX phone, top30 surname Korean name 검출 OK. 그러나 **점선 없는 RRN/phone (P1-3)**, **top30 외 성씨 (P1-2)** 통과. 실제 베타 사용자의 입력 패턴을 고려할 때 false negative 가능성 중간. |
| **PHI guard accept patterns** | ❌ | **P0-1 참조** — SAFE_PHRASES 18개 중 3개가 PHI 가드에 reject. 침대번호+초성 형태는 OK이지만 흔한 한국어 단어 (안정, 서울, 강남)가 false positive. |
| **저작권 (가이드라인 본문 0 byte)** | ✅ | `GUIDELINE_REGISTRY`는 metadata only — id, nameKo, society, year, sectionHint (구간 힌트, 본문 X), url. `QuickGuidelineLookup.tsx:143`에서 `WebBrowser.openBrowserAsync`로 학회 사이트 open — content proxy 없음. CLAUDE.md "가이드라인 본문은 절대 DB·코드·시드에 저장 X" 준수. |
| **PIPA §23 30일 auto-purge** | ❌ | **P0-2 참조** — `runRoundsCleanup` 정의는 있지만 어디서도 호출 안 됨. 실제 동작 안 함. |

---

## 6. 잘된 점

mobile-dev agent의 다음 패턴은 **next round들이 패턴으로 사용할 만함**:

1. **Atomic decomposition이 정밀함** — atoms (`PatientAlias`, `RoundsEntryButton`), molecules (`PhraseChips`, `QuickGuidelineLookup`, `PatientCard`), organisms (`PhiWarningBanner`, `SessionSummaryCard`, `RoundsSessionHeader`)로 깔끔히 분리. 화면 코드는 거의 composition만.

2. **`createSession`/`expireSession`/`completeSession`이 immutable** — `lifecycle.ts:97-114`에서 `{...session, status: ...}` 패턴. 테스트 `expireSession.test.ts:139-143`에서 "does not mutate original session" 검증. 모범적.

3. **`isPhiSafeAlias` + `redactPhi` 이중 가드** — 1차 reject, 2차 redact. 단일 함수 의존이 아닌 defense-in-depth. (단 P1-1 redact non-global 이슈는 fix 필요.)

4. **`elapsedLabel`의 negative-time 안전 처리** — 클럭 스큐로 mins<0이어도 "방금 시작" 반환. 명시적 handle은 아니지만 `if (mins < 1)` 분기가 negative까지 cover.

5. **DEFAULT_CHECKLIST_ITEMS의 `Omit<CheckListItem, 'id'>` + map(generateId)** — `types.ts:48-54` + `store.ts:165-168`. 기본 데이터 정의는 id 없이 보관하고, 인스턴스 생성 시 id 부여. immutability + 깔끔한 분리.

6. **모든 RoundsSession 변경이 단일 `set()` 호출 안에서 발생** — `addPatient`, `addNote`, `recordLookup`이 patient + session counters를 하나의 set callback으로 처리. 부분 업데이트로 인한 inconsistency 가능성 차단. (단 P1-6, session expired 가드 누락은 별개.)

7. **테스트가 `±1초 boundary`를 정확히 명시** — `lifecycle.test.ts:85,90,111,115`에서 `SESSION_SOFT_EXPIRE_MS - 1000` / `+1000` 둘 다 케이스로 분리. 회귀 시 즉시 발견 가능.

8. **`accessibilityLabel`이 컨텍스트 풍부** — 예: `RoundsEntryButton:78-82`의 `이어가기 버튼, 현재 환자 ${patientCount}명, ${elapsed}`. screen reader 사용자에게 즉시 이해되는 label. F310 (a11y) 회귀 방지에 좋은 모범.

9. **저작권 가드 = metadata only registry** — `diagnosisGuidelineMap.ts`의 `GUIDELINE_REGISTRY`가 `sectionHint` (구간만) + `url` (deep link) 만 저장. 본문 0 byte 가드 완벽. CLAUDE.md 핵심 전략과 일치.

10. **PhiWarningBanner의 `static`/`warning` variant 분리** — onboarding 식 reminder와 실제 detection 알림을 같은 컴포넌트로 처리. 화면 4개에서 일관된 UI 보장.

---

## 7. 권장 다음 round 작업

- **R115 (P0 fix sprint)**: P0-1, P0-2, P0-3 fix 후 121개 테스트 + 회귀 테스트 신규 추가 (KOREAN_NAME_RE {2,3} 변경에 대한 SAFE_PHRASES 통과 테스트, runRoundsCleanup wiring 통합 테스트, ESLint 회귀 테스트). 1일.
- **R116**: P1-1, P1-2, P1-3 (PHI guard 강화) — top 100 성씨, 점선 없는 RRN/phone, redactPhi /g 플래그. 0.5일.
- **R117**: P1-7 (undo 진짜 동작), P1-9 (AppState background expire). 1일.

전체적으로 mobile-dev agent의 코드 품질은 Round 110+ 평균 위. P0 3건만 fix하면 Phase 0 demo + 베타 유저 30명 시연에 충분히 단단.
