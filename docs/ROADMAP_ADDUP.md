# Roadmap — 20 Add-up Features for GuideOne

> **상태**: v0 proposal · **작성일**: 2026-05-02 · **작성자**: product-manager
> **연계**: `COMPETITIVE_ANALYSIS.md` (출처), `IA_PROPOSAL_V2.md` (탭 매핑), `QUICK_WINS.md` (즉시 착수).
> **검증**: 시험 후 30명 인터뷰 → priority re-rank.

---

## 0. 평가 축

각 feature 는 3축 평가:
- **User value** (1-5) — 학생·전공의·전문의 segment 평균.
- **Implementation cost** — S(≤3일) / M(1-2주) / L(2주+).
- **Differentiation** — Low / Med / High (한국 시장 기준 — 글로벌은 다 있음).

**정책 가드** (모든 feature 적용):
- ❌ 환자 facing 진단 (SaMD 회피).
- ❌ 액션 단어 ("권고/시행/처방") 컴파일 거부.
- ❌ 가이드라인 본문 저장 (deep link 만).
- ✅ AI 출력은 항상 status="draft" + 면책 + citation.
- ✅ 의사 인증 / 환자 PHI 마스킹.

---

## 1. The 20 Add-ups (priority 순)

### F-AU-01 · 음성 검색 (Whisper + Korean medical vocab)
**한 줄**: 마이크 tap → 한국어 의학 용어 발화 → 가이드라인·계산기·약 검색.
3-line: 회진 중 손이 더러울 때, 키보드 안 됨. UpToDate 도 voice 도입. 한국 의학 용어 (예: "관상동맥조영술") 정확도가 핵심 — vanilla Whisper 부족, custom prompt + medical lexicon biasing 필요.
**Closest ref**: UpToDate Expert AI · DoxGPT.
**Phase**: P1 · **Value 4** · **Cost M** · **Diff Med**.
**Tab**: 홈 검색창 옆 mic icon.

### F-AU-02 · GuideOne AI Q&A (citation-grounded)
**한 줄**: 자연어 임상 질문 → 가이드라인 본문 X · GuideOne 카드/계산기/메타데이터 grounding → 답변 + 근거 link.
3-line: Expert AI/Dyna AI/DoxGPT 가 2026 표준. 단, **본문 저작권 회피** 위해 "본문 indexing X, 카드·deep link 만 grounding". RAG over GuideOne content + 학회 사이트 fetch (caching 안 됨, on-the-fly link).
**Closest ref**: UpToDate Expert AI, Dyna AI.
**Phase**: P1 · **Value 5** · **Cost L** · **Diff High** (한국에 없음).
**Tab**: 홈 검색 결과 위 "AI 답변" 카드.

### F-AU-03 · Drug Interaction Matrix (HIRA DUR)
**한 줄**: 30개 약 동시 입력 → severity 4-tier (금기/심각/주의/미약) + 기전 + 대체약.
3-line: Medscape·Epocrates 강점. 한국은 **HIRA DUR API** 가 0.5초 응답으로 이미 운영 중 — partnership · 공공데이터 활용. KPIC 약학정보원 데이터 보강.
**Closest ref**: Medscape Drug Interaction Checker, Epocrates.
**Phase**: P1 · **Value 5** · **Cost L** · **Diff High** (HIRA 통합 한국 mobile 앱 거의 없음).
**Tab**: 발견 (약물 도구) → 상호작용 체커.

### F-AU-04 · 정제 식별 (Pill ID, 모양·각인·색)
**한 줄**: 사진 또는 모양/각인/색 입력 → 한국 시판 의약품 식별.
3-line: KPIC nedrug 데이터 + 식약처 공공데이터 활용. 환자가 가져온 약 식별 (전공의 외래 빈번). 사진 vision 은 v2, v1 은 form-based.
**Closest ref**: Epocrates Pill ID, Medscape Pill Identifier, KPIC.
**Phase**: P1 · **Value 4** · **Cost M** · **Diff High**.
**Tab**: 발견 → 약 식별.

### F-AU-05 · Daily 가이드라인 1개 (Daily Digest)
**한 줄**: 매일 오전 7시 푸시 — "오늘의 가이드라인 1장" + 한 문단 요약 + 학습 카드.
3-line: Read by QxMD · AMBOSS daily plan 패턴. 학생 retention 의 핵심. 알림 거부율 낮추려면 personalize (specialty + 학년) + opt-out 쉽게.
**Closest ref**: Read by QxMD, AMBOSS daily study plan, Duolingo daily.
**Phase**: P0 · **Value 4** · **Cost S** · **Diff Med**.
**Tab**: 홈 상단 카드 + 푸시.

### F-AU-06 · What's New / 가이드라인 개정 feed
**한 줄**: 본인 specialty + 즐겨찾기 가이드라인의 개정·revision 자동 감지 → magazine-style feed.
3-line: UpToDate "What's New" + Read by QxMD magazine. 학회 사이트 RSS/HTML diff polling (월 1회). 옛 버전으로 진료 위험 줄이는 P3 전문의 핵심 needs.
**Closest ref**: UpToDate What's New, Read by QxMD.
**Phase**: P0 · **Value 5** (P3 segment) · **Cost M** · **Diff High**.
**Tab**: 발견 또는 홈 두 번째 카드.

### F-AU-07 · Bullet + Evidence Level 카드 강화
**한 줄**: 가이드라인 카드 = bullet 5개 이내 + 각 bullet 옆 evidence level (A/B/C) 색 마크.
3-line: DynaMed 의 bullet-first 패턴. 30초 의사결정. 현재 GuideOne 카드도 부분 구현 — color-coding + sort 강화.
**Closest ref**: DynaMed.
**Phase**: P0 · **Value 4** · **Cost S** · **Diff Med**.
**Tab**: 가이드라인 detail.

### F-AU-08 · Algorithm Flowchart 시각화
**한 줄**: 진단/치료 알고리즘을 interactive flowchart 로. 노드 tap → 가이드라인 카드 / 계산기 jump.
3-line: DynaMed · AMBOSS · UpToDate 모두 보유. 정적 PDF 가 아니라 React Native SVG + tappable. STEMI, sepsis, DKA 등 5개 시작.
**Closest ref**: DynaMed algorithm, AMBOSS flowchart.
**Phase**: P1 · **Value 5** · **Cost L** · **Diff High**.
**Tab**: 가이드라인 detail 안 + 발견 → 알고리즘 모음.

### F-AU-09 · Specialty Grid 첫 화면 옵션
**한 줄**: 온보딩에서 specialty 선택 시, 홈 첫 화면 = 본인 specialty 가이드라인 + 계산기 grid.
3-line: Calculate by QxMD specialty-first IA. 의대생 = 14개 specialty rotation, 본과 4학년 = 본인 지망 specialty pin. Specialty quick filter chip 도 추가.
**Closest ref**: Calculate by QxMD.
**Phase**: P0 · **Value 4** · **Cost S** · **Diff Med**.
**Tab**: 홈 + 온보딩.

### F-AU-10 · Question Flow Calculator Wizard
**한 줄**: 계산기를 form 이 아닌 wizard ("다음 질문") 로. 이전 답에 따라 다음 질문 분기.
3-line: Calculate by QxMD 의 signature 기능. 임상 thinking 모방, 입력 부담 감소. 13개 계산기 중 점수 단계 많은 것 (CHA2DS2-VASc, CURB-65, qSOFA) 부터.
**Closest ref**: Calculate by QxMD Question Flow.
**Phase**: P1 · **Value 4** · **Cost M** · **Diff High** (한국 없음).
**Tab**: 발견 → /calc.

### F-AU-11 · Anki Integration (deck export)
**한 줄**: 학습 카드 → Anki .apkg export 또는 AnkiWeb sync.
3-line: AMBOSS Anki add-on. 한국 의대생 Anki 사용률 매우 높음. 단방향 export 도 큰 가치. 카드의 Q/A pair + tag (specialty + 가이드라인 ID) 자동 생성.
**Closest ref**: AMBOSS Anki integration.
**Phase**: P1 · **Value 5** (학생 segment) · **Cost M** · **Diff High** (한국 학생용 Anki 자동화 없음).
**Tab**: 메모 → 내 학습 카드 → export.

### F-AU-12 · 회진 모드 / 야간 모드
**한 줄**: 다크 모드 + larger tap target + 글자 크기 +2 + 핵심 정보 only.
3-line: 새벽 당직 인턴 needs (P2). UI mode toggle 1tap. 가이드라인 카드 = 첫 bullet 만, 계산기 = 결과만 큰 글씨.
**Closest ref**: Epic Haiku night mode.
**Phase**: P0 · **Value 4** · **Cost S** · **Diff Med**.
**Tab**: 내 정보 → 설정.

### F-AU-13 · 30초 임상 카드 (TikTok-style scroll)
**한 줄**: 발견 탭 안 "feed" 모드 — 카드 한 장 = 화면 한 장, 위로 스와이프 = 다음 카드.
3-line: 학생 segment 전용. 하루 3분 스크롤 = 가이드라인 10개 본 효과. 카드는 Q/A 또는 1-Bullet 만. 통계: AMBOSS High-Yield + Duolingo 의 retention pattern.
**Closest ref**: TikTok, AMBOSS High-Yield mode.
**Phase**: P2 · **Value 4** (학생) · **Cost M** · **Diff High**.
**Tab**: 발견 → 30초 카드.

### F-AU-14 · ICD/KCD-8 코드 매핑
**한 줄**: 각 가이드라인 카드에 KCD-8 코드 표시 + 검색 가능. EMR 진단명 입력 시 카드 추천.
3-line: EMR documentation 시 KCD-8 입력 필수, 의사가 매번 헤맴. 가이드라인 → 진단 코드 매핑은 본문이 아니라 metadata, 저작권 안전. NHIS 공공데이터 KCD-8 list 활용.
**Closest ref**: Epocrates ICD-10.
**Phase**: P1 · **Value 5** (전공의) · **Cost M** · **Diff High** (한국 없음).
**Tab**: 가이드라인 카드 metadata + 검색.

### F-AU-15 · 보험 적용 빠른 확인 (HIRA 급여)
**한 줄**: 약·검사·시술 → "급여 / 비급여 / 선별급여 / 100분의 X" + 산정코드 + 최근 변경일.
3-line: 이미 GuideOne v0.1 에 insurance layer 있음. HIRA 공식 데이터 quarterly sync + 최신성 배지 (90일 미갱신 = 노랑, 180일 = 빨강 — CLAUDE.md 정책 준수).
**Closest ref**: Epocrates Formulary (한국판).
**Phase**: P0 (이미 진행) · **Value 5** · **Cost M** · **Diff High**.
**Tab**: 카드 detail nested-stack.

### F-AU-16 · 의사 인증 시스템
**한 줄**: 의사면허번호 + 협회 verify + 전공의 = 수련병원 인증.
3-line: Doximity + MediGate 핵심 hook. 커뮤니티 신뢰성 + 전문가 view 권한. 의협 partnership 또는 OCR 면허증 업로드 manual review (v1) → 자동 (v2).
**Closest ref**: Doximity, MediGate.
**Phase**: P1 · **Value 4** · **Cost M** · **Diff Med**.
**Tab**: 내 정보 → 인증.

### F-AU-17 · Specialty Anonymous Board (커뮤니티)
**한 줄**: Specialty 별 익명 board, verified 의사·학생만 read/write, 가이드라인 카드 quote 가능.
3-line: MediGate 강점 + GuideOne 의 가이드라인 quote → discussion 결합. 윗년차 노하우 코멘트 (CLAUDE.md F-COM 카테고리) 의 자연스러운 surface.
**Closest ref**: MediGate, Doximity, Reddit r/medicine.
**Phase**: P2 · **Value 4** · **Cost L** · **Diff Med**.
**Tab**: 커뮤니티.

### F-AU-18 · AI Scribe (회진 메모 draft, draft-only)
**한 줄**: 회진/외래 voice → SOAP note draft. **항상 "draft, 환자 정보 입력 X" 표기**.
3-line: Doximity 신기능. SaMD 회피 위해 "환자 PHI 자체 입력 금지" + onboarding 강력 안내. 학생 임상실습 케이스 정리 학습 도구로 사용 권장.
**Closest ref**: Doximity AI medical scribe.
**Phase**: P2 · **Value 3** (legal risk 큼) · **Cost L** · **Diff High**.
**Tab**: 메모 → AI 노트 (별도 진입).

### F-AU-19 · Population Filter (소아/성인/임산부/노인)
**한 줄**: 검색 결과 단계에서 population 필터 칩.
3-line: DynaMed 패턴. 소아과의가 adult-only 가이드라인 노이즈 제거. 가이드라인 metadata 에 population tag 필수 — content-curator 작업 추가.
**Closest ref**: DynaMed.
**Phase**: P0 · **Value 4** · **Cost S** · **Diff Med**.
**Tab**: 가이드라인 검색 결과.

### F-AU-20 · Brand ↔ Generic Toggle (성분명 ↔ 상품명)
**한 줄**: 약 monograph 위에 성분명/상품명 toggle. 한국 시판 brand 모두 list.
3-line: Epocrates 패턴 + 한국 reality (성분명 처방 + 대체조제). KPIC 데이터 활용. 학생은 성분명 학습, 전공의는 상품명 빈번.
**Closest ref**: Epocrates, KPIC.
**Phase**: P1 · **Value 4** · **Cost S** · **Diff Med**.
**Tab**: 약 detail.

---

## 2. Tab 별 매핑 (현재 6-tab 유지 가정)

> 대안 IA 는 `IA_PROPOSAL_V2.md` 참고.

### 홈 (Home)
- F-AU-01 음성 검색 (검색창 옆 mic).
- F-AU-02 AI Q&A (검색 결과 상단).
- F-AU-05 Daily 가이드라인 1개.
- F-AU-09 Specialty grid.
- F-AU-12 야간/회진 모드 (toggle).

### 가이드라인 (Guidelines)
- F-AU-06 What's New feed.
- F-AU-07 Bullet + Evidence Level 강화.
- F-AU-08 Algorithm flowchart.
- F-AU-14 KCD-8 매핑.
- F-AU-19 Population filter.

### 메모 (Notes)
- F-AU-11 Anki export.
- F-AU-18 AI Scribe (별도 진입, draft-only).

### 커뮤니티 (Community)
- F-AU-16 의사 인증.
- F-AU-17 Specialty anonymous board.

### 발견 (Discover)
- F-AU-03 Drug Interaction matrix.
- F-AU-04 Pill ID.
- F-AU-10 Question Flow calculator.
- F-AU-13 30초 카드 feed.
- F-AU-15 보험 빠른 확인 (이미 진행).
- F-AU-20 Brand/Generic toggle (약 detail).

### 내 정보 (Profile)
- F-AU-12 모드 설정.
- F-AU-16 인증.
- (구독·CME·history 기존)

---

## 3. Phase 권고 (시험 후 baseline)

### P0 (M1-M3, 시험 직후)
F-AU-05, F-AU-06, F-AU-07, F-AU-09, F-AU-12, F-AU-15, F-AU-19 → 7개. 모두 cost S/M, value ≥ 4. **Quick wins 수준 + 콘텐츠 metadata 보강**.

### P1 (M3-M6)
F-AU-01, F-AU-02, F-AU-03, F-AU-04, F-AU-08, F-AU-10, F-AU-11, F-AU-14, F-AU-16, F-AU-20 → 10개. **AI / DUR / Anki / KCD = 차별화 핵심**.

### P2 (M6-M12)
F-AU-13, F-AU-17, F-AU-18 → 3개. Community + 학생 retention + AI scribe.

---

## 4. 가장 큰 leverage 5개 (시험 직후 즉시 시작)

1. **F-AU-15 보험 적용** — 이미 진행 중, 한국 unique 해자.
2. **F-AU-06 What's New feed** — 전문의 retention, magazine-style 으로 시각화.
3. **F-AU-05 Daily 1개** — 학생 retention, 알림 hook.
4. **F-AU-07 Bullet + Evidence** — 카드 UX 즉시 개선, cost S.
5. **F-AU-09 Specialty grid** — 온보딩과 홈 두 곳 한 번에.

---

## 5. Long bet (1개)

**F-AU-02 GuideOne AI Q&A (citation-grounded, 본문 저장 X)**.

UpToDate Expert AI, Dyna AI, DoxGPT 가 2026 standard. **한국 학회 본문 저장 없이도 citation grounding 가능한 RAG-over-deeplink 아키텍처를 처음 만드는 팀이 한국 시장 winner**. 저작권 안전 + AI 차별화 동시. ARCHITECTURE 의 OQ-3 embedding 모델 결정과 직결.

비용 L, 위험 L (hallucination + legal). 그러나 안 하면 1년 안에 글로벌 player 가 한국 진출하면서 무력화될 risk 더 큼.

---

## 6. 미국 시장 success metric 차용

- AMBOSS = 본과생 retention 60%+ (AMA 기사).
- Doximity = 미국 의사 80% 등록.
- UpToDate = 직장인 Q-DAU/MAU ~40%.
- Calculate by QxMD = 의사 NPS 매우 높음 (정확한 수치 없음, 무료 + 광고 X 가 핵심).

GuideOne 목표 (시험 후 인터뷰로 검증):
- 의대생 D30 retention 30%+.
- 전공의 weekly active 50%+.
- "30초 안에 답" success rate 70%+ (사용자 자가보고).

---

## 7. Open question — 무료 vs 프리미엄

**현재 입장**: v1 완전 무료 + 광고 없음 (Calculate-QxMD 모델).

**근거**: 한국 의대생·전공의 segment 의 P0 needs 는 AMBOSS / UpToDate 보다 **한국화·한국 보험·한국어 검색**. 무료가 진입 hook. 유료는 evidence 부족.

**v2 검토**:
- Institutional license (대학병원·의대) — UpToDate 모델, B2B.
- AI Q&A query 무제한 = 유료, monthly free 30 query — Anthropic API 비용 cap.
- CME credit 자동 — 유료 (Medscape, UpToDate 미국).

**결정 보류**: 시험 후 30명 인터뷰 + 6개월 사용 데이터 → 결정.

**찬성 (premium 도입)**: API 비용 cap, 지속가능, 신뢰 (의사는 무료 의심).
**반대 (계속 무료)**: 학생·전공의 진입 장벽, MediGate 무료가 표준, 광고 없음 + 무료 = 차별화.

---

## 8. 다음 액션

1. orchestrator → product-manager: 본 문서 review + 시험 후 인터뷰 질문지에 20개 feature 검증 항목 추가.
2. product-manager → solution-architect: F-AU-02 (AI Q&A 저작권 안전 RAG) ARCHITECTURE.md 신규 섹션 요청.
3. product-manager → ui-ux-designer: F-AU-07, F-AU-08, F-AU-13 wireframe.
4. product-manager → content-curator: F-AU-14 (KCD-8) + F-AU-19 (population) metadata schema 추가.
5. progress-keeper: features.json 에 F-AU-01 ~ F-AU-20 신규 항목 20개 추가 (acceptance · priority 명시).
