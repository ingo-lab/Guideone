# RG01 — Reasoning Gate ("정답을 미루는 도구")

> 작성: 2026-07-09 · idea-collider Mode C 삼각 충돌 산물 · 근거: 두 Nature 2026 논문

## 1. 왜 (방향성)

두 논문이 정면 충돌한다:

- **[AI-induced never-skilling in medical education](https://www.nature.com/articles/s41591-026-04438-y)** (Nat Med 2026): 수련 초기 AI 의존 → 임상 추론 역량 미형성("never-skilling", deskilling·mis-skilling 과 구분). 처방 = ① AI 전 독립 역량 기준선 → ② 비판적 보정 → ③ 감독하 AI 통합. 핵심: "AI 가 해로운 게 아니라 **언제·어떻게** 도입하느냐."
- **[Towards autonomous medical AI agents (MIRA)](https://www.nature.com/articles/s41586-026-10675-5)** (Nature 2026): 자율 에이전트가 sandboxed EHR 에서 전 워크플로 수행, **진단 정확도 의사 능가**하며 가이드라인 준수.

**GuideOne 의 방어적 정체성**: MIRA 가 오는 세계에서 GuideOne 이 MIRA 가 되려 하면 (a) SaMD 규제로 죽고 (b) 되더라도 never-skilling 을 가속한다. 방어 가능한 니치 = **자율 에이전트 시대에 인간 임상 추론을 지키는 역량 빌더**. 이는 GuideOne 의 기존 제약(치료 권고 X·본문 저장 X·PHI 0)과 완벽히 정합한다.

## 2. 무엇 (핵심 메커니즘)

도구 결과(점수·감별·가이드라인)를 열기 전, 트레이니가 **먼저 자기 예측을 1탭 커밋**해야 결과가 열린다. 커밋 후 결과가 *보정 피드백*으로 공개된다. 도구 열람을 **인출 연습(retrieval practice)** 으로 전환 = desirable difficulty 강제.

## 3. 안전 경계 (사후검시관 플래그 — 카드의 생사)

| 위험 | 방어 |
|---|---|
| 응급 상황에서 빠른 조회를 막음 | `decideGate` 가 **oncall·working 이면 자동 우회**(SS01 근무 상태 결합) |
| 마찰이 이탈을 유발 | **학습 모드 opt-in, 기본 꺼짐** → 마찰 0 |
| 환자 데이터 유입 | 커밋 = 자기 예측만. PHI 0(도메인 값만) |
| 치료 권고로 오인 | 교육 시뮬레이션·정보 표시. SaMD 비접촉, F250 준수 |

## 4. 구현 (shipped R293)

- `mobile/src/features/reasoning/reasoningGate.ts` — 순수: `decideGate(state, learningMode)` · `isCommitValid` · `calibrationOutcome`.
- `mobile/src/ui/molecules/ReasoningGate.tsx` — 몰큘: 게이트 활성 시 예측 커밋 → 결과 공개. 토큰 only, 텍스트 props 주입.
- 테스트 13(pure 9 + molecule 4). tsc 0.

## 5. 다음 (백로그)

1. **호출부 통합**: CalcCompactRunner·감별 카드·가이드라인 카드에 `ReasoningGate` 래핑(옵트인). 근무 문맥은 `useShiftState().glance.state` 주입.
2. **학습 모드 토글**: settings 에 `reasoningLearningMode` + 온보딩 설명.
3. **카드 #2 Calibration Ledger**: 커밋 이벤트를 분과·스킬 태그로 집계 → profile 보정 리포트 + FSRS 약한 영역 우선 시드(R244 패턴). E4 임상 타임라인의 한 렌즈.
4. **i18n**: 현재 한국어 기본 props → STRINGS 키.
5. **Rule B**: 통합 시 페르소나 5명 검증(전공의·인턴 prime, 학생 상시 활성).

## 6. features.json

RG01 엔트리(category: education, _round_verified) 통합 라운드에서 추가 예정.
