# GuideOne wedge — "내 근무가 곧 홈" (Shift Spine, SS01)

> 작성 2026-06-11 · 상태: **설계 확정 → 구현(R275~)** · 출처: idea-collider 성좌 충돌(Mode B)
> 미션(CLAUDE.md HANDOFF R-line 77): 스킬 생태계 × idea-collider × 의사 실사용 wedge.

---

## 1. 한 줄로

토스의 *잔액 글랜스*에 대응하는 **당직표 글랜스**를 만들어, GuideOne을 "특정 질문 있을 때만 여는 pull 레퍼런스"에서 **"내 근무를 아는, 매일 여는 임상 스파인"**으로 뒤집는다.

## 2. 문제 (왜 wedge가 필요한가)

- GuideOne = 14탭·60+스토어·110기능·idea-collider 유틸 12종 → **기능 최대주의**(토스의 정반대).
- 매일 열 이유(daily habit hook)가 없음. UpToDate·MDCalc·약학정보원과 같은 *stateless pull 도구*.
- 토스 증명 엔진: `wedge(최고빈도 1개) → glance(수동 곁눈질) → spine(상태가 앱을 재라우팅)`.

## 3. 핵심 통찰 (bisociation)

| 토스 | GuideOne |
|---|---|
| 잔액 글랜스 = 은행이 끝내 소유 못 한, 매일 확인하는 개인 상태 | **당직표 글랜스** = UpToDate가 구조적으로 못 들어오는, 매일 확인하는 개인 상태 |
| 공인인증서 없이 3탭 | 설정 없이 1탭으로 앱이 내 당직 밤을 깔아줌 |
| 상태가 슈퍼앱 표면을 라우팅 | **근무 상태가 12 유틸을 시간상 정확한 단일 스파인으로 라우팅** |

**창발 속성**: 같은 앱이 콜 사이클 어디냐에 따라 *시간상 정확한 다른 임상 표면*을 0-스위칭으로 보여준다. (UpToDate/MDCalc는 내가 오늘 당직인 걸 모른다.)

## 4. 결정적 자산 재사용 (= 부품 다 있음, 스파인으로 안 묶였을 뿐)

| 자산 | 역할 |
|---|---|
| `lib/clinicalContext.ts` `resolveContext({manual})` | `manual` 슬롯 = 권위 override 주입점 (source:'manual', conf:1) |
| `ContextMode = oncall\|rounds\|opd\|study\|research` | 근무 상태 → ContextMode 매핑 타깃 |
| `stores/oncall.ts` (CSV import·per-date entry·`todayStr()`·`Shift`) | **당직표(Phase 2) 이미 구현** — 오늘 내 근무 lookup |
| `stores/nightShiftMode.ts` (`isActive`, `activate`) | 당직 모드 토글 |
| 홈 `MetricStrip`·`NextStepRail`·`ContextChips`(`manualCtx` state) | 글랜스 surface + 1탭 교정 |

## 5. 구조 (Units)

- **`resolveShiftState(input) → ShiftGlance`** (순수, SS01 brain) — `(segment·now·rosterShiftToday·nightShiftActive·manualState)` →
  `{ state: 'oncall'|'working'|'off'|null, source: 'manual'|'roster'|'nightshift'|'time', contextOverride: ContextMode|null }`.
  - 우선순위: **manual > roster(오늘 당직표) > nightshift > time**.
  - `contextOverride`: 권위 신호일 때만 ContextMode 반환. **`time` source → null → 기존 resolveContext 시간로직 위임 = 회귀 0.**
  - 학생·연구자 = 근무 개념 N/A → `{state:null, override:null}` (위임).
- **`useShiftState()`** (hook, R276) — oncall 로스터(`todayStr()`)·nightShiftMode·manual store 구독 → `resolveShiftState` 호출.
- **`ShiftStateGlance.tsx`** (molecule, R276) — 홈 상단 passive 배너("당직 중 · 3시간차" / "오프 · 다음 당직 D-3") + 1탭 교정 칩(근무·당직·오프). 교정값을 `manualCtx`로 주입.
- **홈 배선** (R276) — `ShiftGlance.contextOverride`를 기존 `manualCtx` 우선순위로 `resolveContext`에 전달.

## 6. 스파인 연결 (12 유틸 → 하나)

```
당직(oncall)  → call-log · critical-labs · drug-dose · focus-reader · oncall widget
근무(working) → rounds · opd · handoff prep · checklist
오프(off)     → review-queue · mnemonics · srCards · D-day(다음 당직 카운트)
```
logbook = 근무 중 자동 piggyback. D-day = 당직 카운트가 글랜스에 역공급.

## 7. 가드 (절대)

- **PHI 0**: 근무 상태 = *본인* 근무일정. 환자 데이터 0. oncall 로스터는 alias·device-only.
- **SaMD 비접촉**: 상태=네비게이션 라우팅. 진단·처방·권고 동사 0(F250).
- **본문 0byte**: 가이드 본문 저장 X.

## 8. 막힌 지점 (정직)

진짜 일정을 마찰 0으로 넣기. 월간 당직표 수동입력은 습관을 죽임(토스 反).
→ **MVP = 캘린더 없이 "오늘 상태 1탭"**(시간 default 추정 + 1탭 교정). 글랜스는 *수동 곁눈질*(passive)이라 토스식 습관 보존. 엑셀 붙여넣기 파싱(oncall CSV)은 이미 존재 → Phase 2에서 연결.

## 9. 빌드 순서 (라운드)

1. **R275** — `resolveShiftState` 순수 모듈 + 테스트 (이 PR). 소비처 0이라 회귀 0. ← 스파인의 brain.
2. **R276** — `useShiftState` hook + `ShiftStateGlance` molecule + 홈 배선 + a11y. ← 글랜스 가시화.
3. **R277** — 통합 라운드: Rule B 페르소나 검증(≥5) + `features.json` SS01 엔트리 + 다음 당직 D-count(oncall 미래 entry) 연결.
4. **R278+** — 상태별 스파인 라우팅 강화(NextStepMatrix가 contextOverride 소비), 당직표 붙여넣기 온보딩.

## 10. 차별점 (요약)

UpToDate/MDCalc/약학정보원 = stateless 글로벌 레퍼런스. GuideOne = **"당직표를 아는 유일한 임상 앱"** — 개인 근무 스파인은 글로벌 퍼블리셔가 구조적으로 못 들어오는 자리.
