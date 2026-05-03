# AI Summary (Pattern E) — Spec

> 작성: 2026-05-03 · Round 48 · 우선순위: P1 (Settings opt-in, 기본 OFF)

## 개요

가이드라인 detail 화면에 "AI 요약" 카드를 옵트인으로 노출. 사용자가 자기 발급 Anthropic API 키를 등록하면, Claude Haiku 4.5 가 본문(공개 가이드라인 텍스트)을 받아 5-7 개의 핵심 권고 + 약물 + 의사결정 단계 + 인용 섹션을 JSON 으로 반환. 캐시는 디바이스 AsyncStorage 에만 저장.

**핵심 안전 원칙**: PHI 위험 0 (입력은 published guideline body), 사용자 키 사용 (앱 운영비 0), 모든 권고에 sectionIdx 인용 강제 (할루시네이션 가드).

## 데이터 흐름

```
1. 사용자가 /profile/ai-features 에서 토글 ON + Anthropic API 키 등록
2. 가이드라인 detail 화면 진입 → AiSummaryCard idle 상태
3. "AI 요약 생성" 버튼 탭 → getAnthropicKey() (secureStore)
4. body.title + body.sections[0..7] (각 ≤1500 자) → digest 빌드
5. 시스템 프롬프트 + digest → POST https://api.anthropic.com/v1/messages
   - model: claude-haiku-4-5
   - max_tokens: 2048
   - x-api-key: 사용자 키 (메모리만, 로깅 X)
6. 응답 JSON parse + 검증:
   - summaryKo (string) 필수
   - keyRecs[] ≥1 필수, 각 항목에 class + text
   - citations[] ≥1 필수, sectionIdx 가 실제 섹션 범위 내
   - keyDrugs[] / decisionFlow optional
7. AiSummary 객체 → useAiSummaryStore.setSummary(guidelineId, …)
8. AiSummaryCard 가 success 상태로 재렌더 → bullet list + chips + citations
9. citations chip 탭 → onCitationPress(sectionIdx) → 본문 해당 섹션 스크롤
```

## 파일 구조

| 파일 | 역할 |
|---|---|
| `mobile/src/features/ai-summary/types.ts` | `AiSummary`, `AiSummaryKeyRec`, `AiSummaryCitation` 등 |
| `mobile/src/features/ai-summary/generate.ts` | `generateSummary(body, apiKey)` — Claude API 호출 + JSON parse + 검증 |
| `mobile/src/features/ai-summary/index.ts` | barrel |
| `mobile/src/features/ai-summary/__tests__/generate.test.ts` | jest 3 케이스 (success / 401 / malformed) |
| `mobile/src/stores/aiSummary.ts` | Zustand persist — `byGuidelineId: Record<string, AiSummary>` |
| `mobile/src/ui/molecules/AiSummaryCard.tsx` | idle / loading / success / error 4-state UI |
| `mobile/app/profile/ai-features.tsx` | 토글 + 키 링크 + 비용 안내 + 캐시 초기화 |
| `mobile/src/stores/settings.ts` | `aiSummaryEnabled: boolean` (v5 → v6 migrate) |

## 보안 / 프라이버시

### 어떤 데이터가 Claude API 로 전송되는가

- **전송**: 가이드라인 메타 (title_ko, publisher) + 첫 8 섹션 본문 텍스트 (각 ≤1500 자, 총 ~12k 자 ≈ ~10k input tokens).
- **전송 안 함**: 사용자 정보, 앱 사용 기록, 다른 가이드라인, 디바이스 식별자, IP 외 추가 식별자.

본문은 published clinical guideline (공공누리 / CC BY / 학회 공식 PDF) 의 내용이므로 PHI 없음. Tier 2/3 (license 제한) 본문은 애초에 sections 배열이 비어 있으므로 카드가 노출되지 않음.

### API 키 처리

- 키는 `expo-secure-store` (Keychain / Keystore) 또는 web AsyncStorage 에 저장.
- API 호출 시점에만 메모리로 읽혀 `x-api-key` 헤더로 `api.anthropic.com` 직접 전달.
- 절대 GuideOne 서버에 전달 X. 절대 로그/Sentry/telemetry 에 포함 X.
- 사용자가 /profile/anthropic-key 에서 즉시 삭제 가능.

### Hallucination Disclaimer

모든 AI 생성 권고는 다음 가드를 통과:

1. **JSON-only** — 시스템 프롬프트가 자연어 응답 금지. JSON 외 토큰은 거부.
2. **Mandatory citations** — 모든 keyRecs 항목은 `citations[].sectionIdx + quote` 로 본문 섹션을 인용해야 함. 인용 없으면 `AiSummaryError('인용을 확인할 수 없습니다')`.
3. **Section bound check** — `sectionIdx` 가 실제 `body.sections.length` 범위 밖이면 자동 클램프.
4. **UI disclaimer** — AiSummaryCard 하단에 "AI 생성 · 오류 가능 · 반드시 원문 확인 · 교육 목적만" 항상 노출.
5. **SaMD safety** — 시스템 프롬프트가 "이 환자에게 X 처방하세요" 같은 진단/처방 결정 언어 금지.

## Cost Model

`claude-haiku-4-5` 가격 (2026-05 기준):

- 입력: $1 / 1M tokens
- 출력: $5 / 1M tokens
- KRW 환산: × 1300 (₩/USD)

전형 1회 요약:

- 입력 ~10k tokens (시스템 프롬프트 + body digest) = $0.010 = ₩13
- 출력 ~800 tokens (구조화 JSON) = $0.004 = ₩5.2
- **합계 ≈ ₩18 / 1회** (하지만 실제 token 사용량은 본문 길이에 따라 ₩2~₩20 범위로 변동)

Anthropic 측 사용자 키로 직접 과금 → 앱 운영비 0.

## UI States

```
┌─ idle ────────────────────────────────────────────────┐
│ ✨ AI 요약 생성                                        │
│ 본문에서 핵심 권고 5-7개와 약물·의사결정 단계를 추출. │
│                                                        │
│ [ AI 요약 생성 ]                                       │
│ Anthropic API 키 필요 · 약 ₩2 / 1회                    │
└────────────────────────────────────────────────────────┘
↓ tap
┌─ loading ─────────────────────────────────────────────┐
│ ⏳ Claude 가 요약 중… (~5초)                           │
└────────────────────────────────────────────────────────┘
↓ success
┌─ success ─────────────────────────────────────────────┐
│ ✨ AI 요약 (베타)         [재생성]  [지움]            │
├────────────────────────────────────────────────────────┤
│ 고혈압의 진단 기준은 SBP ≥ 140 또는 DBP ≥ 90 mmHg…  │
│                                                        │
│ ✓ 핵심 권고 (5)                                        │
│ [Class I] · SBP ≥ 140 시 고혈압 진단                  │
│ [Class I] · 생활습관 개선 우선 시행                    │
│ [Class IIa] · ARB/ACEi 1차 약제 고려                   │
│   …                                                    │
│                                                        │
│ 💊 핵심 약물 (3)                                       │
│ [losartan · 50mg PO QD]  [amlodipine · 5mg PO QD]     │
│                                                        │
│ 🧠 의사결정 단계                                        │
│ ① SBP ≥ 140 → 고혈압 진단                              │
│ ② 동반 질환 없음 → 생활습관 개선                       │
│                                                        │
│ 인용 섹션                                              │
│ [§1 진단 기준 →]  [§2 1차 치료 →]                     │
│                                                        │
│ ─ 이번 요약: ₩2.4 · claude-haiku-4-5                   │
│ AI 생성 · 오류 가능 · 반드시 원문 확인 · 교육 목적만   │
└────────────────────────────────────────────────────────┘
```

## 테스트

`generate.test.ts` 3 케이스:

1. **happy path** — 잘 형성된 JSON 응답 → 모든 필드 검증 (keyRecs / keyDrugs / decisionFlow / citations)
2. **401 unauthorized** — `AiSummaryError("API 키가 유효하지 않습니다…")` 검증
3. **malformed JSON** — 응답이 자연어 → `AiSummaryError("JSON 응답을 해석할 수 없습니다…")` 검증

mocked fetchImpl 사용 — 실제 Anthropic API 호출 없음.

## 출시 체크리스트

- [x] aiSummaryEnabled 기본 OFF
- [x] AsyncStorage migration v5 → v6
- [x] /profile/ai-features 에 활성화 알럿 (PHI 없음 + 비용 안내)
- [x] AiSummaryCard 의 idle 상태에 비용 명시
- [x] 모든 keyRec 인용 강제 (validateAndCoerce)
- [x] Hallucination disclaimer (카드 하단 + ai-features 화면)
- [x] x-api-key 헤더 — 메모리만, 로깅 X
- [x] Tier 2/3 본문 (sections 비어있음) → 카드 안 보임
- [ ] zero-retention 옵션 활성 안내 (Anthropic Console)
- [ ] clinical-validator 사인오프 (베타 출시 전)

## 미해결

- **OQ-AI-1** — Sonnet vs Haiku — 한국 의학 용어 정확도 측정 (v1.5 에서 옵트인 모델 선택)
- **OQ-AI-2** — Streaming response — 현재는 buffered. 큰 본문에서 사용자 체감 latency 측정 후 streaming 마이그레이션 검토.
- **OQ-AI-3** — Prompt caching — Anthropic 의 90% 캐시 할인 활용 (반복 가이드라인은 거의 없으므로 가치 낮음, 시스템 프롬프트만 캐시 가능).
- **OQ-AI-4** — RAG 정밀도 — quote 가 실제 본문 substring 인지 후처리 검증 추가 가능 (현재는 sectionIdx 만 검증).
