# 의학 교육 앱 경쟁 분석 — Education-Side Features for GuideOne

**작성**: 2026-05-08
**범위**: GuideOne 의 교육-사이드 기능 (플래시카드, 퀴즈, 임상 계산기 11+) 을 다음 단계로 확장하기 위한 글로벌·한국 의학교육 앱 deep dive.
**대상 사용자**: 실습 학생 (의대 본과) → 인턴 → 전공의 → 전문의 (CME).

---

## Executive Summary (한 단락)

세계적으로 검증된 의학교육 앱 8 종 (Anki/AnKing, AMBOSS, Sketchy, Boards & Beyond, Pathoma, Osmosis, OnlineMedEd, UWorld) 을 학습과학·가격·기능 축에서 분석한 결과, **공통 핵심은 "spaced repetition (간격 반복) + retrieval practice (능동 회상) + dual coding (시각·언어 이중 인코딩)"** 이라는 인지심리학 3개 축이다. 이 중 가장 강력한 retention lever 는 **간격반복 플래시카드** (Anki 가 USMLE Step 1 점수를 4–13점 끌어올림 — three studies 메타분석) 이며, 가장 강력한 commercial lever 는 **레퍼런스–문제풀이–학습플랜 통합** (AMBOSS 가 의대생 → PGY-1 까지 $0.55/day 로 lock-in) 이다. 한국 시장은 메디톡·QBOOK·메디프리뷰가 KMLE 기출/단권화는 채우지만, **간격반복 알고리즘·시각 니모닉·임상추론 케이스·전공의/전문의 보드 시험 디지털 인프라가 거의 비어 있다**. GuideOne 이 가이드라인 본문을 owning 하지 않아도, **(가이드라인 anchor) ↔ (간격반복 카드) ↔ (계산기 결과) ↔ (KMLE/전공의 시험 문제)** 4-방향 연결로 한국 medical education 의 결정적 unbundling 을 만들 수 있다. 본 문서는 12개 구체 기능 + 3개 전략 플레이를 우선순위화한다.

---

## 1. 학습과학 기초 (각 앱이 채택한 인지심리 원리)

| 원리 | 정의 | 효과 크기 | 누가 채택 |
|---|---|---|---|
| **Spaced repetition** (간격반복) | Ebbinghaus 망각곡선에 맞춰 1d→3d→7d→14d→28d 간격 검토 | Step 1 점수 +4–13 (high vs low Anki users) | Anki/AnKing, Quesmed, Picmonic, UWorld flashcards |
| **Retrieval practice** (능동회상) | 수동 reading 대신 능동적으로 답을 인출 | "robust and strongly backed" — health professions 메타리뷰 (PMC12292765) | Anki, UWorld, AMBOSS Qbank |
| **Dual coding** (이중부호화) | 시각 + 언어 동시 인코딩 → 별도 메모리 경로 | Picmonic — retention +331%, exam +50% (자체 보고) | Sketchy, Picmonic, Osmosis, Pathoma |
| **Interleaving** (교차연습) | 한 과목 마스터 후 다음으로 가지 말고 섞어 풀기 | Implicit in mixed Qbanks | UWorld, AMBOSS, OnlineMedEd |
| **Elaboration** (정교화) | "왜 정답인가 / 왜 오답인가" 의 단계별 reasoning | UWorld 의 핵심 차별점 — "step-by-step reasoning" | UWorld, AMBOSS |
| **Concrete examples / Worked cases** | 추상 개념을 임상 vignette 로 grounding | OnlineMedEd Case X, Osmosis DMTs | OnlineMedEd, Osmosis, AMBOSS |

> 출처: PMC10403443, PMC11186069, link.springer (Anki systematic review 2026), PMC12292765, picmonic.com.

---

## 2. 앱 별 deep dive (8 글로벌 + 한국 4)

### 2.1 Anki / AnKing (간격반복의 황금표준)

- **What learning science principle**: Spaced repetition + retrieval practice (둘 다 채택). Open-source SuperMemo SM-2 알고리즘 → 이제 FSRS (Free Spaced Repetition Scheduler) 로 진화.
- **AnKing deck size**: 35,000+ 카드 (Step 1 + Step 2 + Step 3 일부). Zanki, Brosencephalon, Pepper 등 상위 deck 들의 통합·정제판. **100,000+ 의대생 사용**.
- **Pricing**: Anki desktop = 무료, AnkiMobile (iOS) = $24.99 일회성, AnkiHub (협업·공유 cloud) = $4–6/month, AnKing 무료.
- **Reddit (r/medicalschool / r/medicalschoolanki) 핵심 포인트**:
  1. **Tag system**: First Aid, Boards & Beyond, Pathoma, Sketchy, Costanzo, UWorld 의 ~98% 와 cross-tag → **lecture 기반 unsuspending workflow** 이 industry standard
  2. **AI 카드 생성** (StudyCardsAI 같은 도구): 70–90% 시간 절감 (sole complaint: ChatGPT 카드는 quality control 필요)
  3. **Hate speech 페달링**: "수년간 spacebar 만 누르고 있다" 라는 burnout 호소가 동시에 존재
- **Korean availability**: Anki 자체는 free·다국어. **AnKing 한국어판 ZERO**. KMLE-aligned spaced-rep deck 부재 — 큰 갭.

### 2.2 AMBOSS (the all-in-one juggernaut)

- **What it nails**: 레퍼런스 라이브러리 (1,400+ peer-reviewed articles) + Qbank (Step 1 2,800+, Step 2CK 3,400+, Step 3 2,200+) + Anki integration + Score Predictor + Knowledge App (clinical reference, offline) 의 unified UX. "Side-by-side article + question" 이 핵심.
- **Pricing**: Student Life = until end of PGY-1, **$0.55/day (≈$200/year, ~$400 over 2 years)**. SA self-assessment $49.99 별도. Attending tier 별도.
- **Reddit / SDN forum 핵심**:
  1. "Best quick reference for diseases, treatments, medications" — 학생들이 **임상 실습 중 phone 에서 찾는 1순위 reference**
  2. UI/UX 가 "fantastic and very user-friendly" — `Highlighting + High-Yield mode` 가 reading 을 능동화
  3. AI Mode Clinical Care (2025 출시) — 임상의용 AI 검색 agent
- **What competitors lack**: AMBOSS 만큼 **임상 reference + 시험 prep 통합한 곳 없음**. UWorld 는 Qbank only, OnlineMedEd 는 video heavy.
- **Korean availability**: 영어 only. UI 한국어 ZERO. 한국 의대생들이 영어로 쓰지만 진입장벽 높음.

### 2.3 Sketchy (visual mnemonic 비디오)

- **What it nails**: Dual coding + 내러티브 메모리 — 미생물·약리·병리 개념을 illustrated cartoon scene 으로 시각화. "이 그림에 박테리아 X 의 모든 특성이 다 들어있다" 라는 single-frame 압축.
- **Content**: Sketchy Micro 100+ vignettes, Sketchy Pharm 27+ hours, 평균 3–25분 비디오.
- **Pricing**: NP 기준 $99.99 부터 (3/6/12개월 플랜). Med 약 $200–400/year 로 추정. 7-day free trial.
- **Reddit 핵심**:
  1. "Nothing beats Sketchy for micro and pharm"
  2. 시각학습자에게 절대적; 비시각학습자에게는 비효율
  3. 비싼 가격이 가장 큰 불만 (Picmonic 이 1,000+ 더 많은 토픽 + 더 저렴함을 어필)
- **Korean availability**: Zero. 한국 약리·미생물용 **네이티브 시각 니모닉 자료 거의 없음**.

### 2.4 Boards & Beyond (preclinical 비디오 + Q-bank)

- **What it nails**: Dr. Ryan 의 lecture-style 비디오 (490+, 22 categories, 50%+ 가 2024 이후 갱신). Step 1 의 foundational knowledge 표준.
- **Pricing**: 명시적 2025 가격은 페이지에서 확인 어렵고, AMA 회원 시 3개월 무료 프로모. 추정 $250–500/year.
- **Reddit 핵심**: 1,000+ 보드 스타일 문제 추가, searchable transcripts, custom playlist. Pathoma 와 함께 "preclinical big two".
- **Korean availability**: Zero.

### 2.5 Pathoma (병리학 합본)

- **What it nails**: 35시간 비디오 + 218페이지 책 = **single-author concise review** (Dr. Husain Sattar). High-yield outline + 원리 기반 설명. 페이지당 정보밀도가 산업 최고.
- **Pricing**: $85 (3개월) / $100 (12개월) / **$120 (21개월, 책+비디오 포함)** — 산업 best value.
- **Reddit 핵심**:
  1. "Concise, high-yield, comprehensive" — 모순적 3 단어가 동시에 성립
  2. Pathology 는 Pathoma 만 봐도 충분
  3. 책+비디오 cross-reference 가 스마트
- **Korean availability**: Zero. **한국 의대 본과 2학년 병리 통합 강의에 매핑된 디지털 자료 거의 전무.**

### 2.6 Osmosis (Elsevier — animation + clinical reasoning)

- **What it nails**: Whiteboard-style animation + decision-making trees (DMTs) — diagnosis/management flowchart. 6M+ 사용자.
- **Pricing**: 단일 사용자용 합리적 가격 (정확 수치 비공개), 기관 라이선스 별도. 월/6개월/연간/다년 옵션.
- **Reddit 핵심**: Animation 이 USMLE step 보다는 nursing/PA/foundational 에 강함. 의대생 사이에서는 Boards & Beyond/Pathoma 보다 비주류.
- **Korean availability**: Elsevier 한국 채널 있으나 의대생 통상 사용 안 함.

### 2.7 OnlineMedEd (clinical rotation 비디오)

- **What it nails**: 70+ hours organized high-yield content for **clinical rotations + Step 2** (preclinical 보다 임상 강조). 80% 의 미국 3·4학년이 사용. Free Qbank 출시 (2024) 가 큰 사건.
- **Content**: 400+ pages notes, 1,200 vignettes, 10,000+ flashcards.
- **Pricing**: 연간 구독 (Spring20 코드 20% 할인). Premium $400+/year 추정.
- **Reddit 핵심**: "Underrated for rotations" (SDN forum 평). Step 2 점수를 "+25점 끌어올림" 후기 (TheMDJourney).
- **Korean availability**: Zero. **한국에서 본과 3·4학년의 임상실습용 비디오 자료 = 학교 내부 자료 + 메디톡 단권화 정도.**

### 2.8 UWorld (Q-bank 의 골드 스탠다드)

- **What it nails**: 90%+ 미국 의대생 사용. **17-step 인간 검토 프로세스**, 모든 답변·오답에 step-by-step reasoning + visuals + 메모/플래시카드 통합. NBME 시험 vignette 길이·distractor 논리 모방.
- **Pricing**: ~$429/3개월, $599/year 등 (시험에 가까울수록 비쌈).
- **Reddit 핵심**: "Closest thing to NBME". 오답 explanation 의 깊이가 압도적. spaced-rep flashcards 자체 통합.
- **Korean availability**: Zero. **한국 KMLE Qbank (메디톡, QBOOK) 가 explanation 깊이·UX 면에서 큰 격차.**

---

### Korean apps deep dive

#### 2.9 메디톡 (Meditalk.io)

- **What it does**: KMLE/전공의 시험용 동영상 강의 + 문제풀이. **47.5점 초고득점자의 단권화** (콘텐츠의 시그니처) + 1,000+ Q&A.
- **Korean USP**: 한국 의대 본과 4학년·인턴이 **메디톡 단권화 PDF** 를 산업 표준 자료로 인용. KMLE-aligned 콘텐츠 측면에서 No.1.
- **What's missing**:
  1. **간격반복 알고리즘 ZERO** (단권화는 정적 PDF 가 본질)
  2. **시각 니모닉 ZERO** (Sketchy 한국판 부재)
  3. **임상추론 시뮬레이션 ZERO** (case-based learning 없음)
  4. **모바일 UX**: 데스크톱 위주, mobile-first 가 아님
- **Pricing**: 비공개. 추정: 단권화 패키지 30–50만원 / 시즌.

#### 2.10 메디프리뷰 (MediPreview)

- **What it does**: 의대교육연구소. 예방의학·의료법규 KMLE 전자책 (각 12k–30k원) + 비디오. **2003년 설립**의 산업 베테랑.
- **Korean USP**: KMLE 예방의학·의료법규 의 de facto 표준.
- **What's missing**: PDF/비디오 단방향. 능동 학습 도구 (퀴즈·플래시카드·간격반복) 의 빈약.

#### 2.11 QBOOK

- **What it does**: KMLE 대비 **계통별 (소화기 = 내과+외과 통합) + 임상 프로세스 (진단→치료) 순서로 문제 + 리뷰** 구성.
- **Korean USP**: clinical-process 기반의 문제 grouping 이 unique. UWorld 의 시스템·과목별 grouping 과 유사.
- **What's missing**:
  1. AI tutor / explanation 깊이 약함 (UWorld 17-step 같은 것 없음)
  2. 간격반복·flashcard 통합 부재
  3. 모바일 native 앱 약함 (웹 위주)

#### 2.12 KMLE.co.kr / MD라이브러리 / 메디스태프

- **KMLE.co.kr**: 의학 검색 엔진 — 의학용어·약품·진료지침서 검색. 학습 도구가 아닌 reference. 2002년 시작 = 한국 의학 정보의 wikipedia.
- **MD라이브러리**: 의대 도서·자료 mall.
- **메디스태프**: 의료인 SNS·라이프 플랫폼. 학습 X.

---

## 3. Feature Matrix

| 앱 | 가격 (USD/년) | 학습과학 원리 | 타겟 단계 | 콘텐츠 타입 | 한국어 |
|---|---|---|---|---|---|
| Anki/AnKing | 무료 + $25 iOS | Spaced rep + retrieval | M1–M4 + residency | 35k+ flashcards | X (deck 부재) |
| AMBOSS | $200 (student) / $0.55/day | Retrieval + elaboration + interleave | M1 → PGY-1 | Qbank + library + Anki integration | X |
| Sketchy | $200–400 | Dual coding + narrative | M1–M2 | 100+ illustrated videos | X |
| Boards & Beyond | $250–500 | Lecture + retrieval | M1–M2 | 490+ videos + Qbank | X |
| Pathoma | $100–120 | Concise review + dual coding | M1–M2 | 35hr video + 218pg book | X |
| Osmosis | 단일 비공개, 기관 lic | Animation + clinical reasoning | M1–M4 + nursing/PA | DMTs + animations + Qbank | △ Elsevier 채널 |
| OnlineMedEd | $400+ | Clinical rotations + retrieval | M3–M4 | 70hr video + 1.2k vignettes + 10k flashcards | X |
| UWorld | $429 (3mo) | Retrieval + elaboration | Step 1, 2, 3 | 17-step Qbank + flashcards | X |
| Picmonic | $200 | Dual coding (audio+visual) | M1–M2 | 2k+ mnemonics | X |
| Quesmed (UK) | £100–200 | Spaced rep + integration | UKMLA + finals | Qbank + 1k notes + flashcards | X |
| 메디톡 (KR) | ~30–50만원/시즌 추정 | Single-document study | KMLE + 전공의 | 동영상 + 단권화 + Q&A | O |
| 메디프리뷰 (KR) | 12–30k원/책 | Reading + lecture | KMLE 예방·법규 | e-book + video | O |
| QBOOK (KR) | 비공개 | Clinical process + retrieval | KMLE | Qbank (계통별) | O |

> 한국어 X = UI·콘텐츠 모두 영어. △ = 부분 한국어 (Elsevier 한국 채널).

---

## 4. GuideOne 을 위한 12개 기능 아이디어 — Retention impact × Build effort 우선순위

> **점수 산정**: Retention impact (1–5, 의학 학습 retention 에 미치는 영향) / Build effort (1–5, 1=수일, 5=수개월). **Priority = impact × (6 − effort)**.

| # | 기능 | Retention Impact | Build Effort | Priority | 근거 |
|---|---|---|---|---|---|
| **1** | **간격반복 카드 (FSRS 알고리즘) — 가이드라인 anchor 와 결합한 SR deck** | 5 | 2 | **20** | Anki Step 1 +4–13점 메타 효과. 가장 검증된 retention lever. FSRS open-source. **Quick Win**. |
| **2** | **계산기 결과 → 즉시 SR 카드 자동 생성** ("이 환자 CHA2DS2-VASc=4 → 항응고 indication" 같은 카드를 user 의 SR queue 에 push) | 5 | 2 | **20** | Calculator + flashcard 통합 = 어디에도 없음. GuideOne native USP. 기존 11+ 계산기와 자연스러운 결합. |
| **3** | **KMLE 기출문제 ↔ 가이드라인 anchor cross-link** (문제 정답 옆에 학회 권고 deep link, 시험과 임상의 직접 연결) | 5 | 3 | **15** | UWorld 의 elaboration 깊이 + 한국 KMLE 콘텐츠. 메디톡·QBOOK 이 못한 cross-reference. 단 KMLE 기출 디지털화 작업이 있음. |
| **4** | **임상 vignette 모드** ("57세 남성 ACS 의심" → diagnosis tree 분기 → 정답 후 가이드라인 권고 카드 push). OnlineMedEd Case X 식. | 4 | 3 | **12** | Case-based learning 한국 부재. SaMD 회피: 키워드/시나리오 매칭만, 자연어 X (CLAUDE.md 원칙 #6). |
| **5** | **Daily review feed** (Quesmed 모델) — 사용자의 SR queue + KMLE 기출 5문제 + 가이드라인 오늘의 권고 카드 1개 = 15분 morning ritual | 4 | 2 | **16** | Habit-forming. 한국 사용자 retention 의 핵심. |
| **6** | **시각 니모닉 카드 (한국 약리/미생물 100개)** — Sketchy 식 한국화 illustrated mnemonics | 5 | 5 | **5** | High impact 이지만 illustrator 인력 + 6–12개월 작업. Phase 2. 외주 가능. |
| **7** | **Score Predictor** — KMLE/전공의 시험 예상점수 (사용자 SR + Qbank 성취도 기반 회귀모델) | 4 | 3 | **12** | AMBOSS 의 차별점. 한국 부재. 사용자 retention + 프리미엄 전환 강력 hook. |
| **8** | **High-Yield 모드 (가이드라인 본문에 highlight 압축)** | 4 | 2 | **16** | AMBOSS Highlighting/HY mode 의 한국화. 본문 owning 안 해도, 학회 anchor + 사용자 노트 + 면책으로 가능. |
| **9** | **전공의/전문의 보드 시험 prep** (내과·외과·정신과 등 분과별 분리) — 메디톡 단권화 외에 디지털 alternative 부재 | 5 | 4 | **10** | 한국 시장 큰 갭. 분과별 학회 가이드라인 anchor + 분과별 SR deck + 분과별 Qbank. 콘텐츠 작업이 많음. |
| **10** | **AnkiHub 식 협업 deck** (전공의·동료 사이에 deck 공유, fork/merge) | 3 | 3 | **9** | 한국 의대 동기·선후배 culture 와 잘 맞음. 단독 학습보다 retention 우수 (사회적 학습). |
| **11** | **Voice-driven flashcard review** (이어폰 끼고 출퇴근 reviewing) | 3 | 2 | **12** | 인턴/전공의는 시간 부족. Anki/Picmonic audio mode 의 한국 TTS 화. expo-speech 로 빠른 prototype. |
| **12** | **AI tutor — "왜 정답인가 / 왜 오답인가"** (Claude Sonnet API + 가이드라인 anchor 인용) | 4 | 3 | **12** | UWorld step-by-step reasoning 의 LLM 화. **단**: SaMD 회피 위해 임상 권고/처방 결정 X, 시험 학습 설명만 (CLAUDE.md §6). |

> **Phase 0 (0–3개월)**: #1, #2, #5, #8 (priority 16+) — 모두 build effort 2.
> **Phase 1 (3–6개월)**: #3, #7, #11, #12 (priority 12–15).
> **Phase 2 (6–12개월)**: #4, #9.
> **Phase 3 (12개월+)**: #6, #10.

---

## 5. 한국 시장의 구조적 갭 — GuideOne 이 채울 수 있는 빈자리

### 5.1 한국 KMLE/전공의/전문의 시험 디지털 인프라의 7개 갭

1. **간격반복 (Spaced Repetition) 알고리즘 부재** — 메디톡·QBOOK·메디프리뷰 모두 정적 PDF/비디오 위주. FSRS·SM-2 같은 적응형 알고리즘 한국 의대 없음. (Anki 자체는 사용자 일부 있지만 한국어 deck 표준 없음)
2. **시각 니모닉 부재** — Sketchy/Picmonic 한국판 없음. 약리·미생물 amnesia 가 한국 의대생의 만성 통증.
3. **임상추론 시뮬레이션 부재** — OnlineMedEd Case X / Osmosis DMTs 식의 분기형 케이스 없음. 학교 내부 PBL 외 디지털 자료 X.
4. **전공의/전문의 보드 시험 디지털 자료 부재** — 메디톡이 일부 커버하지만 분과별 (내과·외과·정신과·소청과·산부인과) 깊이 부족. 학회 자체 자료는 PDF 정도.
5. **가이드라인 ↔ 시험 ↔ 임상 결정 cross-link 부재** — KMLE.co.kr 은 검색 only, 가이드라인 조항과 KMLE 기출과 임상 계산기를 연결하는 unified UX 없음.
6. **모바일 native UX 부재** — 메디톡·QBOOK 모두 웹 우선, 진료실/병동에서 phone 사용 시 friction 큼. AMBOSS Knowledge App offline 같은 임상 reference 한국 부재.
7. **CME (전문의 평생교육) 디지털 인프라 부재** — 의협 보수교육은 동영상·PDF 정적. AMBOSS attending tier / OnlineMedEd Continuing Ed 같은 격차.

### 5.2 GuideOne 이 fill 할 수 있는 unique 위치

CLAUDE.md 의 핵심 전략 제약:
- 가이드라인 본문 owning X → metadata + deep link only
- "권고/시행/처방" 액션 단어 X (`ScoreTier.recommendationKo: never`)
- 임상 자연어 케이스 입력 X (v1.0)

이 제약 안에서 **학습 (Education)** 측면은 SaMD 회피 + 저작권 회피의 sweet spot 이 있음:
- **시험 학습은 의료기기 X**. KMLE/전공의 시험 prep 은 entertainment-adjacent education 으로 분류.
- **시험 문제·해설은 교재 저작권** 이슈 있으나, 사용자 직접 입력한 노트/메모/단권화 + 학회 무료 가이드라인 anchor 는 회피 가능.
- **계산기 11개는 이미 saMD-safe** (점수만 출력, 권고 X) → 이를 학습 도구로 unbundle 하는 것이 자연스러움.

→ **GuideOne 의 unique 포지션**: "학회 가이드라인 + 임상 계산기 + KMLE/전공의 시험 prep" 의 3-way 연결 = 한국 의대생부터 전문의까지 7+년 lifecycle 을 모두 커버하는 **유일한 unified app** (메디톡=KMLE 까지, AMBOSS=영어).

---

## 6. 3 Strategic Plays for the Korean Medical Education Market

### Play 1: "본과부터 PGY-5 까지 7년 lock-in" (AMBOSS 한국화)

**핵심**: 한국 의대생이 본과 1학년부터 (해부 SR deck) → 본과 4학년 (KMLE prep) → 인턴 (임상 계산기) → 전공의 (분과 보드 시험) → 전문의 (CME) 까지 GuideOne 을 단일 앱으로 사용.

**왜 작동하나**: AMBOSS 가 미국에서 $0.55/day·PGY-1 까지 lock-in 으로 입증한 모델. 한국 의대 정원 (~3,300/년) × 7년 lifecycle = ~23,000 active users 의 stable base.

**가격**: 학생 9,900원/월 (~Netflix Korea 기본가) → 인턴 14,900 → 전공의 19,900 → 전문의 29,900. 단계별 가격 ramp.

**필요 작업**: 본과 1–2학년 콘텐츠 (해부·생리·약리 SR deck) 가 가장 약점. 메디프리뷰·동화 KMLE 와 partnership 또는 자체 콘텐츠 큐레이션.

---

### Play 2: "학회 + GuideOne = 공식 시험 prep 파트너"

**핵심**: 대한내과학회·외과학회·소청과학회 등 분과 학회와 partnership 해서 **전문의 자격 시험 공식 prep platform** 으로 포지셔닝. 학회는 가이드라인을 정하고, GuideOne 은 그 가이드라인을 학습·시험·임상 결정 도구로 변환.

**왜 작동하나**: 한국은 학회 power 가 강하고 (전문의 자격 결정권), 학회는 자체 디지털 인프라가 약하다. 학회 입장에서는 무료 reach, GuideOne 입장에서는 콘텐츠 정통성. Win-Win.

**Risk**: 학회 정치 (한 학회와 partnership 시 다른 학회 견제). → 분과별 individual partnership, 학회별 별도 파트너십 모듈로 시작.

**필요 작업**: 1–2개 lighthouse 학회 (예: 대한내과학회 또는 대한가정의학회) 와 MOU. 학회 측 추천 (badge: "OO학회 공인 학습자료") 의 가시성.

---

### Play 3: "AI Tutor + 가이드라인 + 한국어" — 한국 medical education 의 unbundling

**핵심**: ChatGPT/Claude 가 영어 의학에서 이미 큰 변화. 한국어 의학 정보 (가이드라인 + KMLE 기출 + 학회 노트) 로 fine-tuned 한 AI tutor 를 GuideOne 안에 embed. 사용자가 "이 환자에서 CHA2DS2-VASc 4점이면 어떻게 공부해야 하나" 라고 물으면 가이드라인 anchor + SR 카드 + 관련 KMLE 기출을 통합 제시.

**왜 작동하나**:
- 한국어 의학 LLM 시장 거의 비어있음 (Nature 2025 paper: LLM Korean medical licensing 분석은 있지만 product 부재).
- 한국 의대생들이 ChatGPT 사용은 하지만 한국어 의학 정확도 불만 + 한국 진료지침 alignment 없음.
- GuideOne 이 가이드라인 metadata 를 owning 하므로 RAG (retrieval augmented generation) 의 ground truth 보유.

**SaMD 회피**: AI tutor 는 **시험 학습 explanation** 만 (CLAUDE.md §6). "이 환자에게 ~~을 처방하세요" 같은 임상 권고 출력 X — 이는 컴파일 단계에서 차단. 가이드라인 anchor + 학습 hint 만.

**필요 작업**:
- Anthropic Claude Sonnet API + 한국어 의학 RAG (이미 ARCHITECTURE.md 에 명시됨)
- 가드레일 (액션 단어 거부 정책 강화)
- 사용자 명시적 면책 (F120, F121 wired up)

---

## 7. 부록: GuideOne 기존 features.json 과 매핑

| 본 문서의 신규 기능 | 기존 features.json 항목 (있다면) | 차이/추가 작업 |
|---|---|---|
| #1 간격반복 카드 (FSRS) | F-flashcard (이미 P0 일부) | FSRS 알고리즘 통합, 가이드라인 anchor 연결 |
| #2 계산기 → SR 카드 | F-calc + F-flashcard 의 cross | 새 wiring. ScoreResult → CardCandidate 빌드 |
| #3 KMLE ↔ 가이드라인 cross-link | (없음) | 신규 P1. KMLE 기출 디지털화 작업 필요 |
| #4 임상 vignette 모드 | (없음) | 신규 P1. SaMD 가드 강화 필수 |
| #5 Daily review feed | (없음) | 신규 P0. push notification (expo-notifications) |
| #7 Score Predictor | (없음) | 신규 P2 |
| #8 High-Yield 모드 | F-highlight | UI 만 강화 |
| #11 Voice flashcard | (없음) | 신규 P1. expo-speech |
| #12 AI tutor | F-aianswer? | 가드레일 명세 강화 (CLAUDE.md §6 wired) |

---

## 8. References

- [PMC10403443 — Anki Cohort Study](https://pmc.ncbi.nlm.nih.gov/articles/PMC10403443/)
- [Springer 2026 — Anki Systematic Review](https://link.springer.com/article/10.1007/s40670-026-02643-5)
- [PMC12292765 — Retrieval Practice Health Professions](https://pmc.ncbi.nlm.nih.gov/articles/PMC12292765/)
- [PMC11186069 — Spaced Repetition Pakistani Students](https://pmc.ncbi.nlm.nih.gov/articles/PMC11186069/)
- [AMBOSS Pricing](https://www.amboss.com/us/pricing) | [AMBOSS Student Life](https://www.amboss.com/us/students/student-life) | [AMBOSS Knowledge App](https://apps.apple.com/us/app/amboss-medical-knowledge/id1169487026)
- [AnKing](https://www.theanking.com/med-student) | [Best Anki Decks 2025 — Ankify](https://www.ankify.app/blog/best-anki-decks-for-medical-students-2025) | [Studycards AI Reddit Review](https://studycardsai.com/blog/ai-flashcards-reddit-review)
- [Sketchy](https://www.sketchy.com/) | [Sketchy Pharm](https://www.sketchy.com/medical-courses/pharmacology) | [Picmonic Pricing](https://www.picmonic.com/pricing/medicine) | [PMC4029202 — Picmonic Study](https://pmc.ncbi.nlm.nih.gov/articles/PMC4029202/)
- [Boards & Beyond](https://www.boardsbeyond.com/) | [Pathoma Pricing](https://www.pathoma.com/features-and-pricing)
- [Osmosis](https://www.osmosis.org/) | [Osmosis Plans](https://www.osmosis.org/plans/md)
- [OnlineMedEd Pricing](https://www.onlinemeded.com/pricing) | [OnlineMedEd Case X](https://www.prnewswire.com/news-releases/onlinemeded-debuts-case-x-interactive-video-based-patient-scenarios-that-help-med-students-prepare-for-real-cases-300812947.html)
- [UWorld Clinical QBank](https://medical.uworld.com/international/clinical-qbank/features/) | [Lecturio — UWorld vs AMBOSS vs Lecturio 2026](https://www.lecturio.com/blog/best-usmle-qbanks-2026-uworld-vs-amboss-vs-lecturio/)
- [Quesmed UKMLA](https://quesmed.com/mla-questionbank/) | [iatroX UKMLA Comparison 2026](https://www.iatrox.com/blog/ukmla-question-bank-comparison-quesmed-pastest-geeky-medics-uworld-iatrox-2026)
- [메디톡](https://www.meditalk.io/) | [QBOOK](https://qbook.kr/home) | [메디프리뷰](https://medipreview.com/) | [KMLE.co.kr](https://www.kmle.co.kr/)
- [Nature 2025 — LLM Korean Medical Licensing](https://www.nature.com/articles/s41598-025-20066-x)

---

**End of document.**
