# GuideOne — 마스터 앱 비전 (시장 흡수 전략)

> 작성: 2026-07-14 (R300) · 근거: 웹 리서치(OpenEvidence/AMBOSS/UpToDate 2026 지형 + 한국 의료앱 지형) + 3종 감사.
> 관계: `MASTER_HARDENING_PLAN.md`(견고성 실행) 위에 얹는 **방향·차별화 전략**. Sonnet 5가 Phase 단위로 dispatch 가능하게 작성.

---

## 1. 2026 시장 지형 (요약)

| 앱 | 강점 | 약점/공백 |
|---|---|---|
| **OpenEvidence** (미국) | 무료(의사 인증)·즉답+인용, 월 2천만 상담, 757k 의사 | 미국 중심(EU/UK 철수), 한국어·한국 가이드라인 X |
| **UpToDate** | 신뢰(7,400 저자·12,000 토픽) | $559/년, AI 전환 느림, 레거시 UI |
| **AMBOSS** | "bounded curated navigation" — Qbank↔임상 브리지, 인용 있는 AI | 한국 임상(심평원·국내 학회 가이드라인) 부재 |
| **MDCalc** | 계산기 UX + 수식마다 근거(PMID) + 명확한 입력 검증 | 정보 나열형, 학습 루프 없음 |
| **메디스태프** (한국) | 의사 인증 커뮤니티 moat·병원 리뷰·일정 | 임상 도구 없음(커뮤니티 전용) |
| **메디톡/메디프리뷰** (한국) | 국시·시험 대비 | 임상 현장(로테이션 이후) 커버 X |

**공백 = GuideOne 자리**: 한국어·한국 가이드라인 기반 **point-of-care 도구 + 학습 루프**를 가진 앱이 없다. 미국의 OpenEvidence 붐이 증명한 것: ① 무료+인증 모델이 채택을 폭발시킨다 ② 즉답에는 반드시 **인용**이 붙어야 신뢰를 얻는다.

## 2. 정체성 — 세 기둥 (이미 씨앗 있음)

1. **근무 스파인 (SS01, shipped)** — "내 근무가 곧 홈". 토스식 글랜스 습관 루프. 경쟁 앱 전부 없음.
2. **저작권-안전 한국 인덱스 (기반 완성)** — 본문 0 byte, 학회 딥링크 665건 + 계산기/체크리스트/약어/니모닉 도구군.
3. **추론 역량 빌더 (RG01, shipped)** — never-skilling 방어. MIRA류 자율 AI 시대에 "정답 주는 앱"이 아니라 "추론을 지키는 앱". 전 세계적으로 이 포지션 선점 앱 없음.

한 줄 정체성: **"한국 수련의의 임상 현장 OS"** — 근무(습관) × 도구(효용) × 추론(성장).

## 3. 흡수 맵 (타 앱 장점 → GuideOne 구현, 제약 필터 통과형)

> 필터: 저작권(본문 저장 X)·SaMD(권고 X)·PHI 0 을 통과하는 형태로만 흡수한다.

| 출처 | 흡수할 장점 | GuideOne 구현 (구체) | Phase |
|---|---|---|---|
| **OpenEvidence** | 즉답+**인용** | 기존 tutor/검색 응답에 "출처 카드"(학회 딥링크+개정일) 의무화 — 본문 대신 링크 인용. `useTutorAsk` 응답 스키마에 `citations[]` | B |
| **OpenEvidence** | 무료+의사 인증 채택 모델 | 베타 무료 유지 + 향후 의사 인증(면허 검증)은 메디스태프처럼 커뮤니티 게이트로만 | C |
| **MDCalc** | 계산기 근거·검증 | 계산기 정의에 `citations:[{pmid}]` 추가(medical-calc-mcp 패턴) + **MedCalc-Bench 골든 회귀 `calc-golden.test.ts`**(HARDENING E6b) — "의료 정확성 CI"는 경쟁 앱도 없는 레벨 | B |
| **AMBOSS** | 학습↔임상 브리지 | RG01 커밋 이벤트 → **Calibration Ledger**(분과·스킬별 내 판단 적중률) → FSRS 약한영역 자동 시드(RG01 spec §5.3) | C |
| **UpToDate** | 개정 신뢰 신호 | 가이드라인 메타에 개정일 배지 + 주간 dead-link CI(HARDENING E5·부록 B 델타 싱크) | B |
| **메디스태프** | 커뮤니티 moat·당직표 | 기존 커뮤니티 코어(R216)+rosterBridge(R287) 강화 — 의국 단위 당직표 공유 임포트(PHI 0, 이름 익명 매칭) | C |
| **Toss** | 글랜스 습관 | SS01 완성 — 잔여: 시프트 granularity(EM 3교대), 당직 주기 패턴 | C |
| **Epocrates** | 약물 상호작용 속도 | **식약처 DUR API**(병용·연령·임부 금기 8종, 이용허락 제한 없음) 야간 배치→캐시→성분코드 조회. "금기 정보만 표시"=F250 통과 (HARDENING 부록 C) | B |
| **Anki** | 장기 기억 | FSRS 이미 보유 — 복습큐·니모닉·약어 연계 shipped. 유지 | — |

## 4. 고칠 것 (신규 발견 포함, 우선순위)

1. ~~출시 차단 P0~~ → PR #150 (R297–299) 완료.
2. **E2b 잔여 24 store persist 마이그레이션** — 데이터 손실 방지 마무리 (HARDENING E2b).
3. **RG01 완결** — 페르소나 5명 검증 + i18n → passing:true.
4. **E3 오프라인 본문 폴백 + 홈 지연 마운트** — 오프라인 병동 = 핵심 시나리오.
5. **전정(T8)**: 155 라우트 중 오펀 13 처리 + store 65→~40 (HARDENING E5). "마스터 앱" = 기능 수가 아니라 **끊김 없는 세 기둥**.
6. 웹 `/` → `/(tabs)` dev 리다이렉트 quirk (저우선, 정적 export 는 정상).
7. backend `test_migration_003` 기존 실패 1건 수정.

## 5. Phase 로드맵

- **Phase A — 베타 진입 (지금)**: PR #150 머지 → 위 4절 2–4번 → EAS/스토어 제출 (STEP3 외부 액션).
- **Phase B — 근거 레이어 (베타 중)**: 출처 카드 의무화 · 계산기 citations+골든 회귀 · DUR API 배치 · 개정일 배지 + 델타 싱크. → "인용 없는 답 없음" 원칙 확립.
- **Phase C — 모트 레이어 (PMF 신호 후)**: Calibration Ledger · 의국 당직표 공유 · 의사 인증 커뮤니티 게이트 · 시프트 granularity. → 옮겨가기 어려운 앱.
- **Phase D — AI 레이어 (신중)**: 사용자 키 기반(운영비 0) 인용-링크 응답 확대. SaMD 경계 유지 — 진단·치료 권고는 영원히 X, RG01 게이트와 결합해 "AI 는 보정 신호" 포지션.

## 6. 검증 지표 (Phase 별)

- A: 스토어 심사 통과 · 크래시 프리 세션 ≥99.5%
- B: 출처 카드 노출률 100%(인용 없는 응답 0) · 골든 계산기 회귀 0 · DUR 캐시 신선도 ≤24h
- C: D7 리텐션(글랜스 열람) · RG01 커밋률 · 의국 초대 K-factor
- D: AI 응답 중 링크 클릭률(인용이 실제 사용되는가)

## 7. 출처

- [OpenEvidence vs UpToDate 2026](https://clinicalaireport.com/compare/open-evidence-vs-uptodate) · [AMBOSS AI vs OpenEvidence](https://www.iatrox.com/blog/amboss-ai-mode-vs-openevidence-point-of-care-evidence-vs-ai-medical-search) · [Best CDS Tools 2026](https://www.verahealth.ai/blog/best-clinical-decision-support-tools-2026)
- [메디스태프](https://medistaff.co.kr/) · [메디톡](https://www.meditalk.io/) · [메디프리뷰](https://medipreview.com/)
- 내부: `MASTER_HARDENING_PLAN.md`(부록 A–D) · `docs/superpowers/specs/2026-07-09-reasoning-gate-rg01.md`
