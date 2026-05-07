# 클리니컬 레퍼런스 앱 경쟁사 심층 분석 (COMPETITORS_CLINICAL.md)

> **목적**: GuideOne 의 features.json / DESIGN.md / PRD.md 에 들어갈 차별화 포인트와 "훔쳐올" UX 패턴을 정리.
> **방법**: 6개 글로벌 앱 (UpToDate / DynaMed / Epocrates / Medscape / VisualDx / AMBOSS) 의 공식 페이지 + 의대생·전공의 후기 + 학술 비교 연구 검색.
> **작성일**: 2026-05-08 · **언어**: 분석 = 한국어, 직접 인용 = 원문 (영문) 유지.
> **저작권 가드**: 인용은 15단어 이하 + 출처 명기. 본 문서는 GuideOne 내부 의사결정 자료, 외부 배포 X.

---

## 1. Executive Summary (한 단락)

UpToDate 는 여전히 글로벌 골드 스탠다드지만 ($579/년, 2026년 기준) **검색 속도 회귀와 고가** 라는 두 약점이 동시에 노출되고 있고 — 한 사용자는 검색이 *"used to be instant but now takes ages"* 라고 평한다 ([App Store complaints, 2025](https://apps.apple.com/us/app/uptodate/id334265345)). DynaMed 는 GRADE 기반 명시적 evidence grading 으로 *"if you want to know what to do in the next 2 minutes, DynaMed is often superior"* 라는 평가를 받지만 ([iatroX, 2025](https://www.iatrox.com/compare/dynamed-vs-uptodate)) 사용자 만족도는 UpToDate 에 밀린다. Epocrates 는 무료 약물 레퍼런스로 압도적 보급을 자랑하지만 *"feels increasingly narrow in scope"* 라며 AI 차별 진단 부재를 지적받고 ([Clinical AI Report, 2026](https://clinicalaireport.com/reviews/epocrates)), Medscape 는 무료 + CME + 뉴스 hybrid 로 점유율을 가져가지만 깊이가 얕다. VisualDx 는 dermatology 시각 진단에 특화되어 있고 (*"snap a picture... analyzed in seconds"* — [VisualDx, 2025](https://www.visualdx.com/)) skin-of-color 다양성에 투자해왔으나 한국 피부톤 데이터는 검증되지 않았다. AMBOSS 는 의대생·전공의 사이에서 USMLE Qbank + 임상 라이브러리 hybrid 로 가장 빠르게 성장 중 ($428/년, $0.55/일 student plan). **공통 weakness 5개**: (1) 모두 영어 단일언어, (2) 한국 가이드라인 미수록, (3) 한국 보험·DUR 미반영, (4) UpToDate 마저 검색 속도 회귀, (5) 어떤 앱도 한국 학회 deep-link 인덱스를 갖지 않음 — 이게 GuideOne 의 5중 해자다.

---

## 2. Six-Row 비교표

| 앱 | 가격 (2025–2026) | 타겟 사용자 | 핵심 기능 1줄 | 한국 가용성 | 모바일 평점/평판 | GuideOne 기회 |
|---|---|---|---|---|---|---|
| **UpToDate** | $579/년 (physician) · 학생/전공의 trainee tier 별도 (US 50% 할인 가능) | 모든 임상의, 입원의 daily reference | 7,600+ 저자가 쓴 evidence-based topic reviews + Lexidrug + 계산기 + Expert AI (2025-09 출시) | 한국 일부 대학병원 institutional access만, **한국어 X**, 개인 구독 비싸서 의대생/전공의 거의 X | App Store 평점 혼재 — 검색 속도 회귀 *"now takes ages"* 클레임 다수 | 한국어 + 한국 학회 인덱스 + 가격 (월 ~만원대) |
| **DynaMed** | $399/년 (개인) · $475/년 (Dyna AI 포함) · 학생 $149 | EBM 우선 임상의, GRADE 좋아하는 사람 | GRADE 기반 명시적 evidence grading + bullet-point 빠른 답 + 35+ specialties | 일부 대학병원만, 한국어 X | KLAS Best in 4년 연속, "non-inferior to UpToDate" 학술 평가 | 한국 가이드라인의 권고등급 (예: KSC, KSN) 표기 — DynaMed 는 한국 학회 grade 모름 |
| **Epocrates** | Free + Plus $179.99/년 (학생/전공의 $49.99) | 약물 lookup 전용, 외래 의사 | 6,000+ 약물 monograph + 30개 동시 약물 상호작용 + Pill ID | 한국 X (FDA 약물 전용) — 한국 약물명·DUR·급여 X | 모바일 fast & well-designed, 무료 tier 가 보급 견인 | 한국 약가 + 급여 + KFDA + DUR 통합 — Epocrates 가 절대 못함 |
| **Medscape** | **무료** (광고/CME 수익 모델) | 학생부터 전문의까지, 뉴스 + 빠른 lookup | 뉴스 + 약물 + 질병 + 450+ 계산기 + 무료 CME + Medscape Consult 네트워크 + Medscape AI (2025-11) | 한국어 X, 일부 한국 의사들이 무료라 보조 사용 | 무료 = 보급률 높지만 *"residents don't use Medscape much... dislike reading long things on phone"* ([SDN forum](https://forums.studentdoctor.net/threads/uptodate-vs-epocrates-vs-medscape.1012788/)) | 한국 의학 뉴스 (대한의사협회지·KMA 신문) 큐레이션 + 의대생 주간 update push |
| **VisualDx** | $299/년 (개인 추정) · 7-day trial | 1차 진료의, 응급의학과, 피부과 | 사진 → AI 차별 진단, 2,800+ 질환·40,000+ 이미지, Project IMPACT (skin of color) | 한국 X · 한국 피부톤 데이터 미검증, 한국어 X | 모바일 *"fast, intuitive"* + dermatology 절대 강자 | 한국인 피부 사진 데이터셋 + 한국 피부과학회 가이드 매핑 (장기 P3) |
| **AMBOSS** | $14.99/월 ($428/년) · Student Life $0.55/일 (PGY-1 까지 unlimited) | 의대생, 전공의, USMLE/Shelf 준비생 | 13,900+ Qbank + 1,500+ topic 라이브러리 + cross-link + 오프라인 + AMBOSS Anki add-on | 한국어 X, KMLE 미커버 (Pacific KMLE 와 경쟁 X) | 2M+ 사용자, 170+ 국가, *"extremely intuitive, user-friendly"* — 학생 사이 가장 빠른 성장 | KMLE Pacific 콘텐츠 와 충돌 X — GuideOne 은 임상 도구 (시험 X) 로 차별화 가능 |

가격·기능 출처: [UpToDate trainee subscriptions](https://www.wolterskluwer.com/en/solutions/uptodate/roles/residents-fellows-students), [DynaMed individual pricing](https://www.dynamedex.com/individual-subscriptions/), [Epocrates Plus](https://www.epocrates.com/plus), [Medscape app](https://www.medscape.com/public/medscapeapp), [VisualDx pricing](https://www.visualdx.com/pricing/), [AMBOSS pricing](https://www.amboss.com/us/pricing).

---

## 3. 앱별 심층 분석

### 3.1 UpToDate (Wolters Kluwer) — Gold Standard

**Core value prop**: 임상의 의사결정 시점에 7,600 명 임상의가 직접 작성한 evidence-based topic review 를 즉시 접근.

**없으면 안 되는 top 3 기능** (Reddit/SDN/리뷰 기반):
1. **야간 당직 즉시 답** — 한 전공의는 *"trusted clinical tool... during night shifts for fast, evidence-based answers"* ([Capterra, 2026](https://www.capterra.com/p/176042/UpToDate/reviews/)) 라고 평. 신경발열·thrombocytopenia 항응고 등 *"high pressure situations"* 가 핵심 사용처.
2. **Graded recommendations + 그래프/표** — 한 SDN 사용자는 DynaMed 으로 옮겼다가 돌아온 이유로 *"useful graphs and tables that DynaMed doesn't have"* ([SDN](https://forums.studentdoctor.net/threads/uptodate-vs-dynamedplus-vs.1292428/)) 라고 적었다.
3. **MobileComplete 오프라인** — 10,500+ topic, 9,700+ graded recommendation 을 1.3GB 로 단말 저장. 와이파이 약한 hospital floor 에서 결정적 ([Wolters Kluwer](https://www.wolterskluwer.com/en/solutions/uptodate/about/mobile-apps/uptodate)).

**모바일 UX 패턴 (잘 되는 것)**:
- 16개 언어 voice search.
- Hierarchy: topic → section → key points panel → graphics → drug interactions.
- Customizable alert (specific topics/updates).

**가격 구조**:
- Physician (US): $579/년 (장기 구독시 할인).
- Trainee (학생/전공의): 별도 할인 tier — AMA 학생 멤버는 50% off, ASCO 전공의 멤버는 20% off 등 학회 멤버십 통한 할인 매트릭스.
- Pro Plus (2025-Q4 출시): Expert AI 포함, 학생/전공의에게도 GenAI 제공.

**한국 가용성**:
- 일부 대학병원 (서울대·삼성·아산·세브란스 등) institutional subscription 으로 IP 인증 접속.
- **한국어 인터페이스/콘텐츠 X**.
- 개인 구독은 비용 부담으로 거의 없음. [UpToDate Korea 공식 채널은 검색되지 않음 — 기회 X 가 아니라 진공 상태].

**약점 / GuideOne 가 노릴 곳**:
1. **검색 속도 회귀** — 2024–25 사이 다수 사용자가 *"used to be instant but now takes ages"* 평가. → GuideOne MVP 의 P0 acceptance 에 *"검색 200ms 이하"* 명시적 박아넣을 만한 차별화 기회.
2. **너무 길다** — UpToDate topic 은 평균 30+ 페이지 분량 학술 review. 전공의가 night shift 에 빠르게 훑기엔 길다. → GuideOne 은 *"한국 가이드라인 핵심 권고 1페이지 카드"* + *"deep-link 로 학회 PDF 풀 본문"* 의 분리가 답.
3. **한국 가이드라인 0개 수록** — 결정적. UpToDate 는 글로벌 evidence 만 다룸. 한국 보험·DUR·KFDA·KSC/KSN 등 한국 학회 권고는 미수록.
4. **고가 + 학생 접근성 한계** — 한국 의대생/인턴은 institutional 외엔 거의 못 씀.

---

### 3.2 DynaMed (EBSCO) — Evidence Grader

**Core value prop**: GRADE 기반 명시적 evidence grading + bullet-point 형식의 "지금 2분 안에 뭐 할지" 답.

**없으면 안 되는 top 3 기능**:
1. **GRADE evidence grading 명시** — *"DynaMed aims to make the level of evidence... transparent... using GRADE"* ([EBSCO](https://about.ebsco.com/blogs/health-notes/dynamed-vs-uptodate-ai-clinical-decision-support-tools-comparison)). UpToDate 는 자체 grading 시스템이지만 systematic review 미공개라는 비판이 있음 ([Laika's MedLibLog](https://laikaspoetnik.wordpress.com/2009/04/05/how-evidence-based-is-uptodate-really/)).
2. **Bullet-point 빠른 답** — 학술 비교에서 *"DynaMed to be non-inferior to UpToDate for both accuracy and speed"* ([PubMed RCT, 2022](https://pubmed.ncbi.nlm.nih.gov/35108739/)).
3. **35+ specialties broader coverage** + 4년 연속 KLAS Best in.

**모바일 UX 패턴**: List view, alphabetical/category 분류, tabbed menu, filter-based search.

**가격**: $399/년 개인, $475/년 (Dyna AI), $149 학생.

**한국 가용성**: 일부 대학병원만, 한국어 X.

**약점 / GuideOne 기회**:
1. UpToDate 보다 사용자 만족도 낮음 (4.1 vs 3.5 stars, 2026 평가).
2. *"In-depth understanding"* 이 약함 — 학생·전공의 학습용으로 부적합.
3. 한국 학회 grading (KSC II-A, KSN III-B 등) 미반영. → GuideOne 이 *"한국 학회 grade 그대로"* 표기하면 DynaMed 이 못하는 영역.

---

### 3.3 Epocrates — Drug Reference King

**Core value prop**: 1초 내 약물 정보 접근 + 30개 동시 상호작용 체크 + 무료 tier.

**없으면 안 되는 top 3 기능**:
1. **30-drug 동시 상호작용 체크** — *"identify interactions among up to 30 medications at once"* ([Epocrates features](https://www.epocrates.com/products/features)).
2. **Pill ID** — *"identify pills using imprint, shape, color"*. 환자가 *"pills wrapped in a napkin"* 가져왔을 때 ([SDN](https://forums.studentdoctor.net/threads/uptodate-vs-epocrates-vs-medscape.1012788/)).
3. **6,000+ Rx/OTC monographs** + 600+ 계산기.

**모바일 UX 패턴**: *"fast and well-designed for point-of-care"* — Plus tier 가 $174.99/년.

**가격**: 무료 + Plus $179.99/년 (학생/전공의 $49.99).

**한국 가용성**: **한국 약물 정보 0%**. 미국 FDA 기준 monograph 만. 한국 약가, 급여, DUR (약물안전사용서비스), KFDA 미반영.

**약점 / GuideOne 기회**:
1. *"feels increasingly narrow in scope"* — AI 차별 진단·자연어 검색 미도입.
2. *"disease content... lacks the depth of UpToDate or DynaMed"* — Plus tier 의 질병 콘텐츠 얕음.
3. **한국 약물 영역은 진공** — GuideOne 이 약학정보원·심평원 OpenAPI 연결시 Epocrates 가 한국에서 절대 못 따라옴. 이게 가장 큰 단기 차별화.

---

### 3.4 Medscape — Free Hybrid (News + Reference + CME)

**Core value prop**: 무료로 뉴스 + 약물 + 진단 + 450+ 계산기 + CME 한 곳에.

**없으면 안 되는 top 3 기능**:
1. **무료 CME + ABIM MOC tracker** — *"free CME/CE credits & ABIM MOC points with an Activity Tracker"* ([Medscape](https://www.medscape.com/public/medscapeapp)).
2. **30+ specialty 뉴스 feed** — FDA 승인, 학회 뉴스, 임상시험 결과 personalized.
3. **Medscape Consult 네트워크** — peer Q&A.

**모바일 UX**: 무료 = 보급률 높음. 단점: *"residents don't use Medscape much as they dislike reading long things on phone"* ([SDN](https://forums.studentdoctor.net/threads/uptodate-vs-epocrates-vs-medscape.1012788/)).

**가격**: 100% 무료 (광고 + CME 스폰서 수익).

**한국 가용성**: 한국어 X, 한국 의학 뉴스 X, KMA 멤버십 미연동.

**약점 / GuideOne 기회**:
1. 한국 의학 뉴스 (KMA 신문, 메디게이트, 청년의사) 큐레이션 0%.
2. 한국 CME (대한의사협회 평점) 미연동 → GuideOne 이 KAMS·KMA 와 협력시 한국 의사 평점 자동 적립이라는 **결정적 한국 후크** 가능.
3. *"too long to read on phone"* — 카드 형식이 답. GuideOne DESIGN.md 의 카드 IA 와 정렬.

---

### 3.5 VisualDx — Image-Based Diagnosis

**Core value prop**: 사진 한 장 + 임상 facts → AI 차별 진단 list, 특히 dermatology·감염성 발진.

**없으면 안 되는 top 3 기능**:
1. **AI 사진 분석** — *"snap a picture... analyzed in seconds"* + 단말 사진 미저장 (HIPAA).
2. **40,000+ 이미지 라이브러리** — 2,800+ 질환, skin-of-color 다양성 강함 (Project IMPACT).
3. **Differential diagnosis builder** — 임상 facts 입력하면 graded differential 생성.

**모바일 UX**: *"fast, intuitive... seamless on desktop, iOS, Android"*. CME 자동 적립.

**가격**: $299/년 추정 ($249 할인). 7-day trial.

**한국 가용성**: 한국어 X. 한국인 피부톤 데이터 미검증 — 2024 SKIN Journal 연구는 *"diagnostic bias for Fitzpatrick I-III"* 보고 ([SKIN, 2024](https://skin.dermsquared.com/skin/article/view/2957)). 한국인 II-IV 톤은 별도 검증 필요.

**약점 / GuideOne 기회**:
1. **단일 도메인** (피부 + 감염 발진) → 한국 의대생/내과/응급의학 1차 reference 로는 한계.
2. AI 진단 = 의료기기 SaMD 리스크 높음 — GuideOne 의 SaMD 회피 전략 (CLAUDE.md §6) 과 정확히 반대 방향. **GuideOne 은 절대 따라가면 안 됨**. 다만 **그림/도식 표시** 패턴 (학회 가이드라인 figure 추출 + 카드 inline) 은 훔칠 만함.

---

### 3.6 AMBOSS — Education + Clinical Hybrid (Fastest Growing)

**Core value prop**: 의대생 day 1 부터 전공의까지, Qbank + 1,500+ 임상 라이브러리 cross-link.

**없으면 안 되는 top 3 기능**:
1. **Qbank ↔ 라이브러리 cross-link** — 문제 풀다가 모르는 용어 즉시 라이브러리에서 검색. *"practice questions while simultaneously looking up relevant terms"*.
2. **테이블/플로우차트 라운딩 도구** — *"simple but detailed tables, charts, and flowsheets... pull these up during rounds"* ([AMBOSS reviews](https://www.amboss.com/us/love-notes)).
3. **오프라인 모드** + Anki add-on + cross-device sync.

**모바일 UX**: *"extremely intuitive, user-friendly"*. 라이브러리 + Qbank 분리 앱 (cross-link).

**가격**: $14.99/월, $428/년, **Student Life $0.55/일** (학생 → PGY-1 끝까지 unlimited). 매우 공격적 학생 가격.

**한국 가용성**: 한국어 X, KMLE 미커버, 한국 학회 가이드라인 미수록. **Pacific KMLE 와 직접 경쟁 X** — GuideOne 이 KMLE 시험 X / 임상 도구 O 로 역할 분리하면 Pacific 와도 충돌 X, AMBOSS 도 진입 못함.

**약점 / GuideOne 기회**:
1. 영어 교육용 → 한국 의대생이 임상 실습장에서 즉시 쓰기 부담.
2. 가이드라인 출처 = 미국·유럽 위주.
3. **테이블·플로우차트·cross-link UX 는 정확히 GuideOne 이 가져와야 할 패턴** — 카드 ↔ 점수계산기 ↔ 약물계산기 ↔ deep-link 의 cross-link 가 GuideOne 의 IA proposal V2 와 완벽히 정렬.

---

## 4. 10개 훔칠/적응할 기능 (Impact-Effort 랭킹)

> 평가 척도: Impact (1-5, 한국 시장 임팩트), Effort (1-5, 구현 난이도). 점수 = Impact × (6 − Effort), 높을수록 우선.

| # | 기능 | 출처 | Impact | Effort | 점수 | GuideOne 적용 메모 |
|---|---|---|---|---|---|---|
| **1** | **카드 IA + 카드↔도구 cross-link** | AMBOSS, UpToDate key points panel | 5 | 1 | **25** | features.json F010·F020 정합. 이미 DESIGN.md 에 있음 — **즉시 강화**. |
| **2** | **MobileComplete 류 오프라인 동기화** | UpToDate, AMBOSS | 5 | 2 | **20** | 한국 병원 wifi dead zone 에서 결정적. expo-sqlite + Drizzle 로 metadata 만 캐시 (본문 X = 저작권 안전). |
| **3** | **30-drug 동시 상호작용 체크 (한국판)** | Epocrates | 5 | 2 | **20** | KFDA + DUR + 약학정보원 API 통합. Epocrates 가 한국에서 절대 못 함. |
| **4** | **검색 200ms 이하 + 최근 검색 / 즐겨찾기** | UpToDate (회귀가 critical 평가) | 5 | 2 | **20** | UpToDate 회귀 사례를 features.json 의 acceptance test 로 명문화: *"any search must complete < 200ms p95"*. |
| **5** | **테이블·플로우차트 inline 표시** | AMBOSS, UpToDate graphics | 4 | 2 | **16** | 학회 가이드라인 figure → 단순 도식화 (저작권 회피: 우리가 다시 그림). PRESENTATION_PROPOSAL.md 와 정렬. |
| **6** | **무료 CME 적립 (한국 평점)** | Medscape, MDCalc, VisualDx | 5 | 4 | **10** | KAMS / KMA 협력 필요 (P1). 일단 features.json P1 에 박아두고, 시험 후 partnership-coordinator 가 협상. |
| **7** | **Voice search (한국어)** | UpToDate (16개 언어) | 3 | 3 | **9** | Whisper API 한국어 점유율. P1 — 외래에서 자판 입력 불가능한 상황 (장갑·시술 후) 에 결정적. |
| **8** | **Specialty 뉴스 큐레이션** | Medscape | 4 | 4 | **8** | KMA 신문 / 메디게이트 / 청년의사 RSS 큐레이션. P1. |
| **9** | **Pill ID (한국 약품)** | Epocrates | 4 | 4 | **8** | 약학정보원 알약 사진 DB 통합 가능. 한국 환자가 한국 약 가져왔을 때 결정적. P1. |
| **10** | **Cross-device sync + Anki-style 기록** | AMBOSS | 3 | 4 | **6** | Supabase Auth + 사용자별 즐겨찾기 sync. v1.5 P1. |

---

## 5. 3개 전략적 차별화 (Where GuideOne Wins)

### 5.1 *한국* 가이드라인 의 유일한 인덱스 — 진공 상태

UpToDate / DynaMed / AMBOSS 모두 한국 학회 (KSC, KSN, KAMS, KOSAID, KSEM 등) 가이드라인을 **0개 수록**. 한국 의대생·전공의가 임상 실습장에서 *"우리 학회 권고는 뭐지"* 할 때 갈 곳이 KMA 학회 사이트 PDF + Pacific KMLE (시험용) 뿐.

GuideOne 의 link-based indexing 전략 (CLAUDE.md §"무엇을 owning") 은 이 진공을 정확히 정조준. **저작권 우회 + 학회 협력 가능 + 검색 가능한 한국 권고 인덱스** 라는 점에서 글로벌 6대 앱 모두가 따라올 수 없는 해자. 학회 deep-link 1개당 30초 등록만 해도 6개월에 100+ 가이드라인 수록 가능 — 그런데 현재 *"한 곳도 안 함"*.

**경쟁 위협 시점**: UpToDate 가 한국 학회와 라이선스 체결 → 6년 + 학회 입장에서 자기 brand 약화 우려 → 거의 안 일어남. AMBOSS 의 한국 지사 진출 → 의대 교과 기반 모델이라 가이드라인 인덱스와 구조적으로 다름. **해자 안전**.

### 5.2 한국 보험 + DUR + 급여 통합 — Epocrates 가 절대 못함

Epocrates 의 약물 강점은 *FDA* 기준이라 한국에선 무용. 한국 보험 (HIRA OpenAPI), DUR, KFDA 약가, 급여 코드 (수가) 통합은 — *"개념상 Epocrates 가 12개월 만에 따라잡을 수 있지만 한국 시장 ROI 가 낮아서 안 함"* 이 가장 가능성 높은 시나리오. GuideOne 이 1년 안에 보험 layer 를 굳히면 Epocrates 의 한국 진출 ROI 가 더 떨어짐 — switching cost 누적. CLAUDE.md 에 이미 *"보험 카드는 분기마다 재검수"* 가 박혀 있어 정합.

**경쟁 위협 시점**: 카카오 / 네이버 가 의료 BU 신설하면 위협. 다만 이쪽도 가이드라인 + 보험 *동시* 처리 회사는 현재 없음.

### 5.3 SaMD 회피 + 점수만 출력 (Compliance 해자)

VisualDx 의 AI 차별 진단 / UpToDate Expert AI / Medscape AI — 모두 글로벌 SaMD 규제 (FDA 21 CFR 880.6315, 한국 식약처 의료기기법) 의 회색 지대로 들어감. GuideOne 의 *"점수만, 권고 단어 X"* 전략 (CLAUDE.md §6, ScoreTier.recommendationKo: never) 은 — **속도 + 비용 + 법적 안전성 3개 동시 우위**.

이 차별화는 *"AI 가 진단 안 함"* 이 단점이 아니라 **한국 의사들이 의료법상 마음 편히 쓸 수 있는 유일한 reference 앱** 이라는 포지셔닝의 강점. 의료 AI 백업도구로 쓰려면 Dr.Oracle / DeepCura 류로 가면 됨 — GuideOne 은 *"보조 reference"* 영역에서 압도적이면 충분.

**경쟁 위협 시점**: 글로벌 앱들이 한국 SaMD 인증을 받기 시작하면 위협. 한국 식약처 SaMD 인증 평균 18-24개월. GuideOne 은 그 사이 100,000+ 사용자 deep moat 만들면 됨.

---

## 6. 출처 (Sources)

### UpToDate
- [Wolters Kluwer UpToDate Pro overview](https://www.wolterskluwer.com/en/solutions/uptodate/pro/uptodate)
- [UpToDate trainee subscriptions](https://www.wolterskluwer.com/en/solutions/uptodate/roles/residents-fellows-students)
- [UpToDate Capterra reviews](https://www.capterra.com/p/176042/UpToDate/reviews/)
- [UpToDate Wikipedia](https://en.wikipedia.org/wiki/UpToDate)
- [UpToDate Expert AI launch (STAT, 2025)](https://www.statnews.com/2025/10/02/uptodate-artificial-intelligence-openevidence-clinical-decision-chatbot/)
- [UpToDate MobileComplete](https://www.wolterskluwer.com/en/solutions/uptodate/about/mobile-apps/uptodate)
- [UpToDate App Store reviews](https://apps.apple.com/us/app/uptodate/id334265345)
- [Laika's MedLibLog evidence critique](https://laikaspoetnik.wordpress.com/2009/04/05/how-evidence-based-is-uptodate-really/)

### DynaMed
- [DynaMed individual subscriptions](https://www.dynamedex.com/individual-subscriptions/)
- [DynaMed vs UpToDate (EBSCO)](https://about.ebsco.com/blogs/health-notes/dynamed-vs-uptodate-ai-clinical-decision-support-tools-comparison)
- [iatroX DynaMed vs UpToDate 2025](https://www.iatrox.com/compare/dynamed-vs-uptodate)
- [PubMed RCT comparison](https://pubmed.ncbi.nlm.nih.gov/35108739/)
- [Duke library point-of-care](https://mclibrary.duke.edu/news/exploring-point-care-tools-uptodate-vs-dynamed)

### Epocrates
- [Epocrates features](https://www.epocrates.com/products/features)
- [Epocrates Plus upgrade](https://www.epocrates.com/plus)
- [Epocrates Capterra pricing](https://www.capterra.com/p/81890/Epocrates/pricing/)
- [Clinical AI Report Epocrates review](https://clinicalaireport.com/reviews/epocrates)
- [Epocrates App Store](https://apps.apple.com/us/app/epocrates-drug-info-pill-id/id281935788)

### Medscape
- [Medscape app overview](https://www.medscape.com/public/medscapeapp)
- [Medscape app App Store](https://apps.apple.com/us/app/medscape/id321367289)
- [Medscape Wikipedia](https://en.wikipedia.org/wiki/Medscape)
- [Medscape Education CME](https://www.medscape.org/global/how-we-educate)

### VisualDx
- [VisualDx pricing](https://www.visualdx.com/pricing/)
- [VisualDx App Store](https://apps.apple.com/us/app/visualdx/id348177521)
- [Modern MedEd VisualDx review](https://modernmeded.com/visualdx-the-ultimate-clinical-decision-support-system/)
- [SKIN Journal bias study 2024](https://skin.dermsquared.com/skin/article/view/2957)
- [Project IMPACT skin of color](https://www.visualdx.com/projectimpact/)

### AMBOSS
- [AMBOSS pricing](https://www.amboss.com/us/pricing)
- [AMBOSS Student Life](https://www.amboss.com/us/students/student-life)
- [AMBOSS Qbank App Store](https://apps.apple.com/us/app/amboss-qbank-for-medical-exams/id1169403493)
- [AMBOSS love notes (reviews)](https://www.amboss.com/us/love-notes)
- [AMBOSS clinical decision support](https://www.amboss.com/us/clinicians/attendings-apps)
- [AMA on AMBOSS](https://www.ama-assn.org/medical-students/usmle-step-1-2/how-amboss-helps-medical-students-maximize-exam-performance)

### Comparative & Korea
- [Student Doctor Network UpToDate vs Epocrates vs Medscape](https://forums.studentdoctor.net/threads/uptodate-vs-epocrates-vs-medscape.1012788/)
- [Mobius MD Best Medical Apps 2025](https://www.mobius.md/blog/best-medical-apps-for-physicians-in-2025)
- [iatroX 5 New Clinical Reference Apps 2026](https://www.iatrox.com/blog/beyond-uptodate-5-new-clinical-reference-apps-2026)
- [Korean Clinical Imaging Guidelines mobile app PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6342762/)
- [Current Status of Clinical Practice Guidelines in Korea (JKMS, 2021)](https://jkms.org/pdf/10.3346/jkms.2021.36.e35)
- [KAMS Google Play](https://play.google.com/store/apps/details?id=com.m2comm.karms)
- [KoMGI guideline.or.kr](https://www.guideline.or.kr/)
- [MDCalc App Store](https://apps.apple.com/us/app/mdcalc-medical-calculator/id1001640662)
- [Sanford Guide pricing](https://www.sanfordguide.com/products/antimicrobial/digital/mobile)

---

## 7. GuideOne 의사결정에 직접 반영할 항목 체크리스트

- [ ] **DESIGN.md** 에 카드 IA + cross-link 패턴 명시 (AMBOSS 모방).
- [ ] **features.json** 의 P0 검색 acceptance: *"p95 < 200ms"* 명시 (UpToDate 회귀 case 의 inverse).
- [ ] **PRD.md** 의 차별화 섹션에 §5 의 3개 전략적 해자 추가.
- [ ] **ARCHITECTURE.md OQ-1** (HIRA OpenAPI) 검증 우선순위 격상 — 보험 layer 가 §5.2 의 핵심.
- [ ] **legal-counsel** 에게 검토 요청: §5.3 의 *"점수만 출력 = SaMD 회피"* 가 한국 식약처 가이드와 정확히 정합하는지 재확인.
- [ ] **partnership-coordinator** (시험 후 활성화 대상): KAMS / KMA / KoMGI 공식 협력 우선순위 확정 — §5.1 해자 강화.
- [ ] **content-curator**: 한국 6대 학회 (KSC, KSN, KSEM, KOSAID, KAFM, KORG) 가이드라인 deep-link 인덱스 100개 작성.
- [ ] **insurance-data-curator**: HIRA + 약학정보원 + KFDA 데이터 정합성 매트릭스.
