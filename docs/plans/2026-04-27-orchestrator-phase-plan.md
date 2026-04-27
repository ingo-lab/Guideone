# Orchestrator Phase Plan — 2026-04-27

> **상태**: Approved by Darren · 2026-04-27 evening session.
> **Pattern**: Multi-agent with orchestrator. Tier 1 = main session (synthesizer + delegator). Tier 2 = research / build specialists. Tier 3 = future (feature leads when team grows past 8).

---

## 0. 어떻게 진행했나 (이 세션의 메타)

```
Darren (PM)
  ↓ "team 에이전트 진행 + 더 sophisticated Claude Code"
[Tier 1: main session = orchestrator]
  ├─ launch claude-code-guide (research)  ─── 병렬 ───┐
  └─ launch ui-ux-designer (design depth) ─── 병렬 ───┤
                                                       ↓
[Tier 2 reports come back]
  ├─ 8 Claude Code best practice 권고
  └─ Top 5 design depth + 22 component extraction candidates
                                                       ↓
[Tier 1 synthesizes — 이 문서]
  ├─ 즉시 적용 (S/M tasks): hook + orchestrator.md + a11y patches
  └─ delegate (L tasks): mobile-dev → Onboarding flow
```

---

## 1. 종합 — 두 에이전트 산출물 핵심

### 1.1 claude-code-guide (8 권고 → 7 채택, 1 검증대기, 1 defer)

| # | 권고 | 채택 여부 | 이유 |
|---|---|---|---|
| 1 | `agentTeams` settings.json config | ⏳ **검증대기** | 2026-04 시점 공식 지원 여부 불명. Anthropic docs 직접 확인 후 |
| 2 | PostToolUse disclaimer hook | ✅ **즉시 적용** | F120/F121 자동 가드. 핵심 ROI |
| 3 | `/insurance-refresh` 슬래시 명령 | ✅ **즉시 적용** | 90/180일 자동 flag. policy compliance |
| 4 | Local Git MCP server | ⏳ 검증대기 | `@mcp/server-git` 패키지 실재성 확인 후 |
| 5 | `/status` 의 OQ 병렬 debugger | 🔜 시험 후 | 5개 OQ 가 시험 후 활성될 때 의미 있음 |
| 6 | 공유 disclaimer-review skill | 🔜 시험 후 | clinical-validator + legal-counsel 가 활성된 후 |
| 7 | orchestrator.md 3-tier 패턴 | ✅ **즉시 적용** | 35명 스케일 대비 docs 갱신 |
| 8 | Plugin 패키징 | ❌ **defer Q3** | 정확한 권고. 현재 우선순위 낮음 |

### 1.2 ui-ux-designer (top 5 → 즉시 1개 + 위임 4개)

| # | 권고 | 노력 | 처리 |
|---|---|---|---|
| 1 | Pretendard font 실제 load | S | ⏳ **mobile-dev 위임** (font 파일 다운로드 + useFonts) |
| 2 | Skeleton loaders (Reanimated shimmer) | S–M | ⏳ **mobile-dev 위임** (이번 라운드 또는 다음) |
| 3 | Bookmark spring + 햅틱 + 토스트 | M | ⏳ **mobile-dev 위임** (이번 라운드 또는 다음) |
| 4 | Onboarding flow (3 화면) | L | ✅ **mobile-dev 위임 (이번 라운드)** — 가장 큰 missing piece |
| 5 | A11y label pass | S | ✅ **즉시 적용** — egregious gap 만 (lang toggle, score 체크박스) |

### 1.3 unresolved UX questions (mobile-dev 가 결정 권한 가짐)

- **UQ-1**: Home greeting "Darren님" hardcode → guest fallback "선생님" 으로 (PRD 톤과 일치)
- **UQ-2**: Learn 탭 라우트 부재 → onboarding 에서 segment="student" 일 때 hide tab + 빈 stub `app/(tabs)/learn.tsx`
- **UQ-3**: Toast z-index 충돌 → tabBarStyle elevation 0 + Toast `position:absolute zIndex: 50`

---

## 2. 이 라운드 — 즉시 적용 (Tier 1 직접)

### 2.1 PostToolUse disclaimer hook
- File: `.claude/hooks/validate-disclaimer.sh` (NEW)
- File: `.claude/settings.json` (modify)
- 조건: 새 화면 파일 (`app/**/*.tsx`) 에 `DisclaimerFooter` 또는 `disclaimer.*_footer` text 누락 시 경고
- **개인정보 안전성**: hook 은 로컬에서만 실행, 외부 전송 X

### 2.2 orchestrator.md 3-tier 패턴
- File: `.claude/agents/orchestrator.md` + `atelier-agents/orchestrator.md` (둘 다 갱신)
- 추가: 3-tier delegation 섹션, 8명+ 시점 발동 룰

### 2.3 A11y egregious gap 패치
- File: `mobile/app/cards/[id].tsx` — lang toggle 에 `accessibilityRole="radiogroup"` + 각 토글 `accessibilityState={{ selected: ...}}`
- File: `mobile/app/scores/[code].tsx` — 체크박스 row 에 `accessibilityRole="checkbox"` + `accessibilityState={{ checked }}` + `accessibilityLabel` Korean

---

## 3. 이 라운드 — 위임 (Tier 2: mobile-dev)

### 3.1 Onboarding flow

**왜**: F004 (onboarding 동의) acceptance 가 features.json 에 P0 인데 화면 0. 시험 후 Supabase 연결 시 disclaimer_accepted_at timestamp 가 첫 인증 흐름의 키.

**무엇**:
- 3 화면: 면책 → segment 선택 → 환영
- `app/onboarding.tsx` + `app/onboarding/segment.tsx` + `app/onboarding/welcome.tsx` (또는 step state 로 1 파일)
- App boot 가드: `onboardingStore.onboardedAt` null → push to `/onboarding`
- 통과 시 `markOnboarded()` + `signInMock` (segment 만)
- DESIGN.md §6.6 wireframe 따름 + Toss 패턴 (3-step progress dot, 큰 CTA, conversational copy)

**가드레일** (mobile-dev 에 명시):
- 동의 체크박스 dismiss 불가
- F120 face footer 모든 step 에 sticky
- segment 'student' 일 때 Learn 탭 노출 (UQ-2 stub 동시에)
- Korean a11y label 강제
- 모든 신규 컴포넌트 → NativeWind className 만 사용 (StyleSheet X)
- 진행 중 외부 분석 / 텔레메트리 dep 추가 X

---

## 4. 다음 라운드 (이후 세션)

| 작업 | 위임 대상 | 노력 |
|---|---|---|
| Pretendard font 실제 load (web font + native .ttf) | mobile-dev | S |
| Skeleton loaders (Reanimated shimmer) for cards/[id], search | mobile-dev | M |
| Bookmark Toss-style spring + expo-haptics + 인앱 Toast | mobile-dev | M |
| 22 inline 컴포넌트 → src/ui/molecules 추출 | mobile-dev (large refactor) | L |
| `/insurance-refresh` 슬래시 명령 | (시험 후) insurance-data-curator | M |
| `/status` 병렬 debugger | (시험 후) | M |

---

## 5. 검증 보류 항목 (Anthropic docs 확인 후)

- `agentTeams` settings.json field 실재성 — 확인 후 채택 결정
- `@modelcontextprotocol/server-git` 패키지 실재성 + 의존성

이 항목들은 hallucination risk 감안 — 잘못된 config 가 settings.json 에 들어가면 사용자 경험에 영향. 확인 후 채택.

---

## 6. 개인정보 가드레일 (이 모든 작업에 적용)

- 의학 콘텐츠 / 사용자 입력 → 외부 LLM 외 third-party 로 전송 X
- 분석 / 텔레메트리 SDK 추가 X (Sentry 도 시험 후 PII scrub 옵션 검증 후)
- 모든 hook / 슬래시 명령 / MCP 는 로컬 only
- HIPAA-ready Enterprise plan 미적용 시점 — 의료 데이터 처리는 시험 후 별도 audit
- 14세 미만 차단 (PIPA), PHI 자동 마스킹 등 기존 작업 원칙 준수

---

## 7. 다음 단계 한 줄

이 라운드: **3 즉시 + 1 위임 (mobile-dev → Onboarding)**. mobile-dev 결과 받으면 코드 리뷰 + 다음 라운드 (Pretendard / skeleton / spring) 위임.
