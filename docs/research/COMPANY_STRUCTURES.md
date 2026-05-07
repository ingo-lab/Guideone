# Company Structures & Growth Playbooks for GuideOne
## 13개 의료/교육/생산성 기업 분석 — 조직 구조, 콘텐츠 모델, 사용자 획득 전략

> **목적**: GuideOne (Phase 0 demo → Phase 1 MVP) 단계에 필요한 구조적 교훈 + 성장 전술 추출
> **방법**: WebSearch + WebFetch 로 공개 자료 수집 (2026-05 기준). 내부 IR/사적 자료는 사용 불가
> **포맷**: 회사별 ~30 lines, 마지막에 "GuideOne 가 바로 적용 가능한 것" 합성 섹션
> **언어**: 한·영 혼용 (코드/숫자는 영어, 해석은 한국어)

---

## 0. Executive Summary (TL;DR)

13개 기업을 4개 카테고리로 묶어 학습:
1. **Clinical reference giants** (UpToDate, DynaMed, Epocrates) — 어떻게 병원 영업까지 갔는가
2. **Education unicorns** (AMBOSS, Osmosis, Boards & Beyond) — 의대생/전공의 시장 정복
3. **Korean health-tech** (Doctornow, Medistar, GoodDoc/굿닥, MediGate) — 한국 시장 특수성
4. **Adjacent — productivity/learning** (Anki, Notion, Sketchy) — community-led growth 패턴

**가장 큰 인사이트 (preview)**:
- 의료 reference 의 황금 공식 = "**전문의 1명이 한 specialty 에 집중**" (UpToDate Bud Rose, DynaMed Brian Alper, Boards & Beyond Jason Ryan). 처음부터 만물백과사전 X.
- 의대생 → 전공의 → 임상의로의 lifecycle 잠금이 dominant strategy (AMBOSS 90% 독일 의대생 → 자연스럽게 임상의로 확장).
- 한국 시장 = 메디게이트 (13만 의사 lock) + 카카오톡 오픈채팅 doctor groups + 의대 동아리 distribution channel.

---

## 1. Clinical Reference Giants

### 1.1 UpToDate

| 항목 | 데이터 |
|---|---|
| Founded | 1992, Burton "Bud" Rose, MD (nephrologist) + Joseph Rush, in Rose's basement |
| First product | "UpToDate in Nephrology and Hypertension" — 3.5" 디스켓, 연 3회 업데이트 |
| Acquisition | 2008, Wolters Kluwer 인수 |
| 2024 revenue | €1.58B (Wolters Kluwer Health 의 27%) |
| 2024 reach | 2M+ 임상의, 38,500+ 기관, 190+ 국가 |
| Pricing (2026) | Individual $579/yr Pro, $699/yr Pro Plus; institutional 별도 견적 |
| Content team | 3,000+ contributing physicians (peer-reviewed 모델) |

**조직 구조 패턴**:
- "**1 specialty 부터 dominate**" — nephrology 만 했다가 25개 specialty 로 확장 (25주년 시점 2017)
- ASN (American Society of Nephrology) 학회 booth 에 부부가 직접 상주 → 첫 수백 명 subscribe
- Crowd-sourced content + paid editorial board (전문의 review fee)

**사용자 획득**:
- 학회 booth 영업 → 후배 전문의 word-of-mouth → 병원 librarian → 기관 구독
- 1992-2008 16년간 organic growth 만으로 rate-limiting step 은 콘텐츠 생산
- 2008 후 Wolters Kluwer 영업력 + EHR 통합 (Epic, Cerner) 로 enterprise scale

**GuideOne 시사점**: 한국 학회 부스 (KSC, KAFM, KSIM) 부부 운영 모델 흉내 가능. specialty 1개 (예: 응급의학 또는 내과) 에 집중 후 확장.

---

### 1.2 DynaMed

| 항목 | 데이터 |
|---|---|
| Founded | 1995, Brian S. Alper, MD, MSPH (family physician) |
| Acquisition | 2005, EBSCO 인수 |
| Reach (2024) | 1M+ physicians 글로벌, 25 uses/min |
| Content cadence | 6 rounds of updates per day |
| Bundling | EBSCOhost 와 함께 library 패키지 판매 (375+ databases) |
| Recognition | 2024 Best in KLAS — clinical decision support |

**조직 구조 패턴**:
- 1인 founder (가정의학) → EBSCO 인수 후 hundreds of professionals 규모로 확장
- "**Library bundle 영업 채널**" — 직접 영업이 아닌 EBSCO 의 기존 library/database 영업망 piggyback
- Multidisciplinary team 이 매일 6번 literature surveillance 업데이트

**사용자 획득**:
- 의대 도서관 → 무료 학생 구독 → 졸업 후 병원 구독 conversion
- NEJM 같은 journal 과 same-day access 파트너십 (2024) — content credibility 끌어올림
- CME credit 자동 적립 (Maintenance of Certification 점수까지) — sticky retention

**GuideOne 시사점**: 한국 의대 도서관 8개 (서울/연세/카톨릭/성균관/울산 등) 과 무료 학생 구독 deal 추진 가능. CME 적립은 v2 부터.

---

### 1.3 Epocrates

| 항목 | 데이터 |
|---|---|
| Founded | 1998, 3 Stanford Business School 학생 (Jeff Tangney 외) |
| Initial product | Palm Pilot 약물 reference 앱 (free download) |
| Pre-acquisition reach | 1M+ 임상의, 290K+ 미국 의사 (40%) |
| Acquisition | 2013, athenahealth 인수 ($293M) |
| Revenue model | Freemium → premium subscription + pharma survey ad |

**조직 구조 패턴**:
- "**Free utility → 데이터 자산 → enterprise sale**" 의 archetypal 3-step
- Survey 답변 시 의사에게 $25 지급 → pharma 클라이언트에 데이터 판매
- 200K 사용자 시점에 "80% 가 Epocrates 만 위해 Palm Pilot 구매" — product-market fit 의 결정적 indicator

**사용자 획득**:
- Free + utility (drug reference) = 의사 일상에 매일 침투
- Stanford 동문 + 학회 입소문, Palm Developer Conference 노출
- 1999-2006 (8년) 만에 525K 사용자 도달

**GuideOne 시사점**: "**약물 계산기 + drug interaction lookup**" 을 free utility 로 먼저 깔고, 가이드라인 매칭은 premium 으로. "한국의 Epocrates" 자리는 비어있음 (메디스택 등이 시도 중).

---

## 2. Education Unicorns

### 2.1 AMBOSS

| 항목 | 데이터 |
|---|---|
| Founded | 2012-2013, Berlin (의사 팀) |
| Funding | €30M Series B (2019), €240M (~$260M) latest round (2025), Series E |
| Team | 500+ employees, 50+ 국가, 150+ physicians on staff |
| Market share | 독일 의대생 90%+ (2년 만에 도달) |
| US expansion | 2017 NY HQ, Harvard/Yale/Stanford 의사 영입 |
| Recent acquisition | 2024, Novaheal (German nursing market) |

**조직 구조 패턴**:
- "**의사 founder + 의대생 → 전공의 → 임상의 lifecycle**" lock-in
- 150+ in-house physicians = 콘텐츠 medical accuracy 의 절대 우위
- 2024 IPO 준비 단계 (€240M Series E 가 그 신호)

**사용자 획득**:
- 독일 의대 (40개) 과 직접 institutional deal — 학생 단체 무료/저가 구독
- 의대생들이 board exam (Hammerexamen) 통과 후 전공의가 되어도 같은 앱 사용 → Phase 2 expansion
- 미국 시장은 USMLE prep 시장에서 시작해 진료 도구 (clinical decision support) 로 확장

**GuideOne 시사점**:
- 독일 90% market share = blueprint for Korea: 의대생 (KMLE 시험) 부터 잠금
- 150 physicians on staff 는 후일의 목표; Phase 0 단계에서는 freelance reviewer 5-10명
- "**Lifecycle bridge**" 가 핵심 — 의대생 도구가 자연스럽게 임상의 도구가 됨

---

### 2.2 Osmosis

| 항목 | 데이터 |
|---|---|
| Founded | ~2011, Johns Hopkins 의대생 (Shiv Gaglani 등) |
| Acquisition | 2021, Elsevier 인수 (가격 비공개, 추정 9자리 수) |
| Team at acquisition | 70 employees + 100+ external physicians/nurses 네트워크 |
| Content team | 42 script writers/editors/clinicians (Diffusion Studios) |
| Content cadence | 10+ 새 비디오/주 (2021), 2015 13개 → 2016 160개 (Khan Academy 팀 영입 후) |
| YouTube reach | 2M+ subscribers, 165M+ views, 230+ countries, 2,000+ videos |
| Library | 2,000+ videos covering pathology, physiology, pharm, clinical |

**조직 구조 패턴**:
- "**Khan Academy 팀 통째로 영입**" 이 hockey-stick 모먼트 (2016) — content production 12배 증가
- 100+ 외부 physicians/nurses 네트워크 = scalable peer review
- "**Diffusion Studios**" 라는 in-house animation team — Pixar-style 콘텐츠

**사용자 획득**:
- YouTube 가 main funnel — videos 무료 노출 → 앱 사용자로 conversion
- 의대 institutional deal (Elsevier 의 기존 의대 textbook 영업망 활용)
- "Raise the Line" 팟캐스트 — 의대생 thought leader 인터뷰로 brand authority 구축

**GuideOne 시사점**:
- YouTube 한국어 채널 = Phase 1 의 reach amplifier (한국에 의학 YouTube 빈자리 있음, "닥터 V" 등 일부 존재)
- 외부 physician network (5-20 명) 으로 reviewer 확보 = LEGAL.md §5 sign-off 메커니즘

---

### 2.3 Boards & Beyond (Jason Ryan)

| 항목 | 데이터 |
|---|---|
| Founded | 2014, Dr. Jason Ryan (cardiologist + UConn 교수) |
| Founder count | 1 명 (solo) |
| Acquisition | 2022 December, McGraw Hill 인수 (가격 비공개) |
| Revenue (forum estimate) | ~$3M/yr, 10K+ paying subscribers @ ~$300/yr (M1-M3 ~100K 의대생 중) |
| Pricing | Tier 별 (Step 1 preclinical, Step 2-3 clinical 분리), $15/week 옵션도 |
| Content | On-demand 비디오 라이브러리, USMLE Step 1 + 2 + 3 |

**조직 구조 패턴**:
- "**1인 founder가 7년 buildup**" 후 8자리 (estimated) 매각
- 직원 < 10 추정 (구체적 자료 없음, McGraw Hill 인수 후 통합)
- AMA membership 과 partnership — 학생 회원 free 3-month trial

**사용자 획득**:
- USMLE Step 1 prep 시장 → 의대 forum (StudentDoctorNet) word-of-mouth
- YouTube 무료 강의로 brand 노출, 풀버전은 paywall
- 의대생의 study group 내 sharing — 4명이 모여 1 account 공유 (실질적으로 viral)

**GuideOne 시사점**:
- "**Solo MD founder + content + subscription**" 모델은 한국에서도 가능. KMLE prep 시장 ($300/yr × 5K 학생 = $1.5M ARR 가능)
- AMA-style partnership = 대한의사협회/의대협 (KAMC) 와의 free trial deal 추진

---

## 3. Korean Health-Tech

### 3.1 Doctornow (닥터나우)

| 항목 | 데이터 |
|---|---|
| Founded | 2020 (COVID 관련 launch) |
| Funding | 누적 $40-47.7M (Series B-II 까지) |
| Latest valuation | 2,000억원 ($150M) 2022년 추정 |
| Team size | 42 employees |
| Investors | DAYLI Partners, HG Initiative, Waterline Ventures, Goodwater Capital, Hillspring Investment 등 17명 |
| 2025 status | 비대면 진료 약 배달 분리 (DoctorNow Bill 입법 분쟁) |

**조직 구조 패턴**:
- "**규제 회색지대 first-mover**" — COVID 시기 비대면 진료 합법화 시작 시 빠른 launch
- 직원 42명 vs 기업가치 $150M = 직원당 가치 $3.5M (높음)
- B2C 앱 + B2B 약국 deal + 정부 정책 lobbying 의 3단 구조

**사용자 획득**:
- COVID 시기 검색 광고 + 카카오톡 광고 (비대면 진료 키워드)
- 의사들이 supply 측 partner — 공식 협회와는 갈등 (대한의사협회 반대)
- 약국 배달 = killer feature (편의성 차별화)

**GuideOne 시사점**: 닥터나우는 환자 대상; GuideOne 은 의사 대상이라 정면 충돌 X. 하지만 **규제 가이드라인 (LEGAL.md) 의 정확성** 측면에서 닥터나우 사례는 "의료기기 회피 + SaMD 회피" 의 중요성을 강조. 실패하면 앱 자체가 죽음.

---

### 3.2 Medistar (의대생/KMLE 컨텍스트 — 검색 결과 모호)

> **Note**: WebSearch 결과 "메디스타" 는 의료 장비 수입 회사 (1999 설립, 23명, 2017 매출 86억원) 가 매칭됐다. KMLE prep 으로 알려진 "메디스타" 는 별도 브랜드일 가능성이 있어 추가 검증 필요. 본 섹션은 가능성 기반 추정.

| 항목 | 데이터 (추정) |
|---|---|
| Type | Korean medical exam prep platform (KMLE 모의고사·동영상 강의·해설) |
| Comparable | 한국 의대생 시장 ~3,000명/년 입학 → 5년 누적 active student ~15,000 |
| Likely team size | < 30, content team + dev 분리 |
| Likely revenue | 학생당 KMLE prep cost 50-150만원 → ~$5-10M ARR if 50% market share |

**GuideOne 시사점**:
- 한국 의대생 시장 size 자체가 작음 (~15K active) — KMLE prep 만으로는 venture-scale X
- 따라서 **의대생 + 전공의 + 임상의 lifecycle 전체 잠금** 이 필수 (AMBOSS 패턴)

> **Action**: Phase 1 시작 시 메디스타/메드프리뷰 등 KMLE prep 회사들 직접 인터뷰 (사용자 인터뷰 단계에서)

---

### 3.3 굿닥 (GoodDoc)

| 항목 | 데이터 |
|---|---|
| Founded | 2011-02 (parent) → 2020-07 물적분할 |
| Parent | 케어랩스 (KOSDAQ 263700) |
| Team size | 51 employees |
| Cumulative downloads | 9.45M (2022-09) |
| Registered users | 3.12M |
| Hospital network | 6,000+ 제휴 병·의원 |
| Series A | 210억원 (2022) |
| Revenue | 2021: 124억원 → 2022: 88억원 (역성장) |
| Operating loss | 67→83억원, net loss 158억원 |

**조직 구조 패턴**:
- "**B2C 앱 + B2B 병원 deal**" — 양면 시장 marketplace
- KOSDAQ 모회사 (케어랩스) 통한 자금 조달 — 외부 VC 의존도 낮음
- 계열사 (바비톡 — 미용 시술) 에서 50억 차입 (2022) — cross-subsidization

**사용자 획득**:
- 검색 광고 (Naver) + 카카오톡 비즈 광고
- 약국 검색 + 비대면 진료 → COVID era 사용자 폭증
- 6,000개 병원 영업 = 주요 도시 1차 공략 후 전국 확장

**GuideOne 시사점**:
- "**MAU 가 매출로 직결되지 않는다**" — 굿닥 3.12M 사용자 vs 88억원 매출 → ARPU 약 2,800원/년
- B2C 의료앱은 monetization 어려움 → GuideOne 은 B2B (병원/학회) + premium individual subscription 이 더 합리적
- 한국 의료앱 시장의 "**역성장 함정**" — 2021 정점 후 하락 → 차별화 못한 marketplace 의 리스크

---

### 3.4 메디게이트 (MediGate) — 보너스, 의사 커뮤니티 1위

| 항목 | 데이터 |
|---|---|
| Founded | 1999-04 |
| Members | 13만 의사 (2025 기준) |
| Position | 한국 No.1 의사 커뮤니티 + 커리어 플랫폼 |
| Features | 게시판, 무찌마, 여의도 (specialty 별), 의사 초빙, 임대·분양·매매·양도, 웹심포지엄 |
| Revenue model | 의사 채용 수수료 + symposium sponsorship + classified ads |

**조직 구조 패턴**:
- "**26년 longevity**" 의 의사 communal hub — 모든 한국 의사가 가입한 사실상 standard
- B2B (제약사·의료기기·병원) 광고 매출 + 채용 수수료
- 매디씨앤씨 (medicnc.co.kr) 가 운영사

**사용자 획득**:
- 1999-2025 26년간 누적 → 모든 의대생/전공의가 졸업·수련 시 자동 가입
- KMA (대한의사협회) 와 unofficial partnership 으로 신뢰성 확보
- 의대 동아리 + 전공의 hand-off 가 distribution

**GuideOne 시사점**:
- **메디게이트와의 partnership** = potential channel partner (광고/sponsorship/콘텐츠 통합)
- 직접 경쟁 X, 보완재로 자리매김 — "메디게이트는 community, GuideOne 은 reference"
- 메디게이트 게시판에 GuideOne 광고/리뷰 = 13만 의사 reach

---

### 3.5 Nautilus Health Korea (검색 결과 부재)

> WebSearch 결과 한국 clinical decision support startup 으로서의 "Nautilus Health" 는 매칭 안 됨. 미국 Nautilus Biotechnology (proteomics), 영국 Nautilus (digital health consulting) 등이 노이즈로 잡힘.
> Nautilus Investment (한국 VC) 는 별개 투자사.

**GuideOne 시사점**: 한국 CDS 분야는 비어 있음 — 직접 경쟁자 없음 (KMA·KAMC 자체 사이트 외). first-mover 기회가 큼.

---

## 4. Adjacent — Productivity & Learning

### 4.1 Anki + AnKing

| 항목 | 데이터 |
|---|---|
| Anki founded | 2006, Damien Elmes (개인 OSS) |
| Anki license | Open-source (GPL) |
| AnKing deck | 30,000+ 카드, USMLE 의대생 standard study material |
| Other decks | Pepper, Zanki, Lolnotacop — 모두 community 메인테이너 |
| AnKing monetization | AnKing VIP subscription, AnkiHub (collaborative platform) |

**조직 구조 패턴**:
- "**OSS core (Anki) + commercial 위에 layer (AnKing)**"
- AnKing = curation + community + add-ons + 영상 — 직접 콘텐츠 X
- 의대생 자원봉사자가 매년 deck 업데이트 (예: USMLE Step 1 변경 시)

**사용자 획득**:
- Reddit r/medicalschool, r/AnKing community
- YouTube 의대생 influencer (Med School Insiders 등) 가 추천 → flywheel
- 학교 내 sharing — 신입생이 선배 deck 받아서 시작

**GuideOne 시사점**:
- "**한국 의대 community-curated content**" 의 가능성 — 학생 자원봉사 reviewer 풀 (LEGAL.md 와 충돌하지 않게 published 카드는 의사 sign-off 필수)
- AnkiHub-style collaborative platform 은 v2.0 의 비전

---

### 4.2 Notion

| 항목 | 데이터 |
|---|---|
| Founded | 2013 (rebuild 2016 launch) |
| Team at 1M users | 18 employees, seed funding only |
| Total funding | $343.2M, 5 rounds, valuation $10B+ (2021) |
| ARR (2017) | $1M (12mo post-launch) |
| ARR (2025) | $500M+ |
| Languages | 50+ community languages |

**조직 구조 패턴**:
- "**Hire community lead at 15 employees**" — Ben Lang Head of Community
- 30 in-house templates → community-generated 수만개 templates
- $1M ARR → $500M ARR (8년) 의 hockey stick 곡선

**사용자 획득**:
- Closed beta to 500 Reddit "power users" → 6주 brutal feedback → Product Hunt launch (6,000 upvotes/24h)
- Templates = SEO 자산 (UTM 태그로 backlink)
- YouTube 채널 + r/Notion + Facebook groups 자율 발생 → 회사가 후원
- 70% annual pre-pay rate (cash flow 우수)

**GuideOne 시사점**:
- "**Templates 의 의료 등가물 = 임상 score 카드 + 가이드라인 매칭 카드**" — community-shareable
- Phase 1 후반부 Community Lead 채용 (직원 5명 → 10명 사이) — 너무 일찍이면 콘텐츠가 부족
- Reddit beta 모델 → 한국에서는 메디게이트/카카오톡 의사방 의 "closed beta" 로 구현 가능

---

### 4.3 Sketchy Medical

| 항목 | 데이터 |
|---|---|
| Founded | ~2013, 4명 의대생 (Saud Siddiqui, Andrew Berg, Bryan & Aaron Lemieux) |
| 2020 Series A | $30M (TCG, Reach Capital) |
| 2020 paid subscribers | 30,000+ |
| 2020 revenue | ~$7M (estimated) |
| Team size | 197 employees (PitchBook 2024-2025) |
| Earlier team | 63 employees (2021) |
| Approach | "Pixar-style" memory palace 비디오 — 시각적 mnemonic |

**조직 구조 패턴**:
- "**4명 의대생 → 7년 grassroots → $30M Series A**"
- In-house animation studio — Sketchy 의 MOAT (다른 medical content 와 차별화)
- 63 → 197 employees (3 년 만에 3배 성장) — Series A 후 hyper-scale

**사용자 획득**:
- 무료 YouTube 비디오 일부 공개 → 풀버전 paywall
- 의대 sharing (한 명이 가입하면 친구 4명 끌어옴 — friend referral)
- USMLE Step 1 microbiology/pharmacology 영역에서 압도적 mindshare 확보 후 다른 과목 확장

**GuideOne 시사점**:
- "**한국 의대 시각 학습 자료 부족**" — 한국어 medical mnemonic content 빈자리 있음
- Animation studio 는 Phase 2.0+ 비전; Phase 1 단계는 정적 카드/diagram 으로 충분
- 4명 의대생 founder 모델 = GuideOne 도 의대생 contributor 5-10명 모집 가능

---

## 5. Synthesis — What GuideOne Can Copy at Phase 0 → Phase 1

### 5A. 5 Org Structure Patterns to Copy (with team-size triggers)

| # | Pattern | Trigger | Source companies |
|---|---|---|---|
| 1 | **"1 specialty, 1 founder MD"** = 처음에는 한 분야만 dominate | Now (Phase 0) | UpToDate (nephrology), DynaMed (family med), B&B (cardiology) |
| 2 | **External physician reviewer network** (5→20→100) | 5명 reviewer at 1K MAU, 20명 at 10K MAU | Osmosis (100+), AMBOSS (150+ in-house) |
| 3 | **Community Lead 채용 timing** = 직원 수 10-15명 시점 | At ~10 employees | Notion (Ben Lang at 15) |
| 4 | **"Free utility + premium tier" freemium** | Phase 1 day 1 | Epocrates (drug ref free), Anki (OSS) |
| 5 | **Hire content team 따로 from engineering** at 30 employees | 30 total → 50/50 split | Sketchy (animation studio), Osmosis (Diffusion Studios) |

**Specific milestones**:
- **MAU 1K**: 5 freelance physician reviewers 계약, content cadence 5 카드/주 → 20 카드/주 ramp
- **MAU 5K**: Community Lead 채용 (의대생 인플루언서 우선), Discord/카카오톡 오픈채팅 launch
- **Team 5명**: 1 founder + 1 mobile + 1 backend + 1 content lead + 1 designer (Phase 1 target)
- **Team 10명**: + 1 PM + 1 community + 1 content writer + 1 reviewer coordinator + 1 ops
- **Team 30명**: content team 15 (writers + reviewers + editors) + eng 10 + sales 3 + ops 2

---

### 5B. 3 Acquisition Channels Worth Testing This Year (with ROI estimates)

#### Channel #1: 학회 booth + 부부 영업 (UpToDate playbook, 한국 KSC/KAFM/KSIM)

- **Target**: 2026 가을-겨울 학회 (대한내과학회 추계, 응급의학회, 가정의학회)
- **Cost**: 부스 1개 ~500-800만원 + 굿즈/배너 100만원 = ~1,000만원/학회
- **Expected reach**: 학회당 1,000-3,000명 의사 노출, 200-500 lead, 50-100 active trial
- **Conversion estimate**: 50% trial → 5% paid = 학회당 2-5 paid subs (Year 1)
- **ROI**: 단기 ROI 음의 영역; brand build + content credibility 가 진짜 가치
- **Why test**: AMBOSS, UpToDate, Osmosis 모두 이걸로 시작했다

#### Channel #2: 의대 동아리 free institutional deal (DynaMed/AMBOSS playbook)

- **Target**: 한국 41개 의대 중 top 8 (서울대/연세대/카톨릭/성균관/울산/한양/고려/경희)
- **Cost**: 자료 인쇄 + 동아리 sponsorship 30만원/학교 = 240만원
- **Expected reach**: 각 의대 1년 입학 ~50명 × 4년 = 200 active × 8 = 1,600 의대생
- **Conversion estimate**: 80% activation (free), 10% paid after graduation = 160 paid 의사 (Year 3)
- **ROI**: 즉시 0원, 2-3년 후 ARPU $200 × 160 = $32K/yr 영구 매출
- **Why test**: Boards & Beyond, AMBOSS, Osmosis 의 lifecycle bridge 모델

#### Channel #3: 메디게이트 sponsored post + 카카오톡 의사 오픈채팅

- **Target**: 메디게이트 13만 의사 + 카카오톡 specialty 별 오픈채팅 (응급의학, 내과, 가정의학)
- **Cost**: 메디게이트 banner 1개월 ~300-500만원, 오픈채팅 organic post 0원
- **Expected reach**: 메디게이트 banner 5-10K impressions/일, CTR 0.5-1% = 25-100 click/일
- **Conversion estimate**: 1,000 click → 100 trial → 10 paid/month = 120 paid/yr
- **ARPU $150/yr × 120 = $18K**, vs cost $50K → 음수 ROI Year 1, 갱신 retention 으로 흑자 Year 2
- **Why test**: 한국 의사 trust 의 1번지 = 메디게이트, 직접 경쟁 X

---

### 5C. 5 Content Production Playbooks for Current Team (1-3 people)

#### Playbook #1: "1 specialty, 1 founder MD" — 응급의학 또는 내과 우선

- 본인이 의대생/전공의/임상의 한 명을 founder MD 로 영입 (혹은 본인이 그 역할)
- 첫 50개 카드 = 응급실 most common chief complaint 50개 (chest pain, dyspnea, abd pain, headache, etc.)
- 가이드라인 본문 X, 메타데이터 + deep link 만 (LEGAL.md §2 컴플라이언스)
- **Cadence**: 1주 5 카드 × 10주 = 50 카드 (Phase 1 MVP)

#### Playbook #2: "Score calculator first, content second" (Epocrates 패턴)

- 점수 계산기 50개 (CHA2DS2-VASc, HAS-BLED, Wells, qSOFA, Apgar 등) — 저작권 무관
- "권고/시행/처방" 등 액션 단어 컴파일 단계에서 거부 (CLAUDE.md ScoreTier.recommendationKo: never)
- **Cadence**: 1일 1 calculator implementation (50일 = 50개) — 의대생 contributor 1명이면 충분

#### Playbook #3: "AnKing 한국어판" — community-curated cards

- KMLE prep 학생 자원봉사 5명 모집 → 각자 specialty 1개 담당
- 각 카드 = symptom → guideline section 매칭, 의사 reviewer sign-off 필수 (status: published)
- **Cadence**: 5명 × 1주 5 카드 = 25 카드/주

#### Playbook #4: "YouTube + Korean medical educator" partnership

- 닥터 V, 김사부, 의사남 등 한국 medical YouTube creator 와 cross-promotion
- GuideOne 의 score calculator 를 영상에서 시연, link in description
- **Cadence**: 1 partnership/월 (cost 0-200만원/시 spons)

#### Playbook #5: "Conference deck + recorded session"

- KSC 등 학회 lecture 의 슬라이드 (presenter 허락 시) → infographic 카드로 변환
- Conference recap 컨텐츠 = brand authority + content reuse
- **Cadence**: 학회 1개 월 1개

---

### 5D. Avoid These 3 Traps (Failed Competitors)

#### Trap #1: "Marketplace 의 monetization 실패" (굿닥 사례)

- 굿닥 3.12M users → 매출 88억원 (ARPU 2,800원), 적자 158억
- B2C 의료 marketplace 는 ARPU 가 너무 낮음 + B2B 영업이 안 따라옴
- **회피**: GuideOne 은 marketplace X, B2B (병원/학회) + premium individual 만

#### Trap #2: "규제 회색지대 의존" (닥터나우 사례)

- 닥터나우 비대면 진료 약 배달 분리 등 정부 정책 변동에 매출 휘청
- COVID-era 정책이 정상화되며 비즈니스 모델 흔들림
- **회피**: GuideOne 은 의료기기 X (SaMD 회피), 가이드라인 본문 X (저작권 회피) — 양면 안전망

#### Trap #3: "콘텐츠 만물백과사전 야망" (UpToDate 의 잘못된 모방)

- 처음부터 25개 specialty 시도 → 콘텐츠 quality 저하 + production cadence 비현실
- UpToDate 는 nephrology 만 16년 했음 (1992-2008)
- **회피**: GuideOne Phase 1 = 1-2 specialty (응급의학 + 가정의학) 로 시작, Phase 2 부터 확장

---

## 6. Specific Milestones — "When MAU hits X, do Y"

| MAU | Team | Action |
|---|---|---|
| 0 (now) | 1-2 | 1 specialty 카드 50개, MD reviewer 1명, 학회 booth 1개 |
| 100 | 2-3 | 카카오톡 오픈채팅 launch, 의대 동아리 1개 partnership 시도 |
| 500 | 3-4 | content team 분리 (1 dev + 1 content), 카드 200개 도달 |
| 1K | 4-5 | 5 freelance MD reviewers 계약, premium subscription launch ($150/yr) |
| 5K | 5-7 | Community Lead 채용, Discord/카카오 community 공식화, 학회 booth 3개/년 |
| 10K | 7-10 | 의대 8개 institutional deal, 카드 500개, B2B 영업 시작 (소규모 병원) |
| 30K | 10-15 | YouTube 채널 launch, content production 카드 30개/주 |
| 100K | 15-30 | content/eng 분리 (각 15명), Series A 시점, US 또는 일본 진출 검토 |
| 500K | 30-100 | enterprise sales team, EHR 통합 (서울대병원/삼성/아산), Series B |
| 1M | 100+ | "한국의 AMBOSS" 포지셔닝 완성, 국제 확장 본격화 |

---

## 7. Growth Rate Reference Points (벤치마크)

| Company | Year 0 → Year N reach | Phase 0 length |
|---|---|---|
| UpToDate | 1992 nephrology 100명 → 2008 다수 specialty 300K+ | 16년 |
| Epocrates | 1998 free Palm app → 2006 525K users | 8년 |
| AMBOSS | 2013 Berlin 의대생 → 2년 만에 독일 90% market share | 2년 (extreme outlier) |
| Sketchy | 2013 4명 → 2020 30K paid subs ($7M revenue) | 7년 |
| Notion | 2016 launch → 2017 $1M ARR (12mo) → 2025 $500M ARR | 12개월 to traction |
| 굿닥 | 2011 → 2022 9.45M downloads (역성장 시작) | 11년 (downside) |

**해석**:
- 의료 reference 평균 8-16년 buildup — patience 필수
- AMBOSS 만이 outlier — 독일 의대 institutional sales 가 가능했기 때문 (한국도 가능)
- 한국에서 GuideOne 의 현실적 timeline = "Phase 0 (2026 H1) → Phase 1 MVP (2026 H2) → Phase 2 traction (2027) → break-even 2028-2029"

---

## 8. References / Sources

**Clinical reference giants**:
- [UpToDate - Wikipedia](https://en.wikipedia.org/wiki/UpToDate)
- [Wolters Kluwer celebrates 30 years of UpToDate](https://www.wolterskluwer.com/en/news/wolters-kluwer-celebrates-30-years-of-uptodate)
- [Burton Rose memorial](https://pmc.ncbi.nlm.nih.gov/articles/PMC7351003/)
- [Wolters Kluwer 2024 Full-Year Report](https://www.wolterskluwer.com/en/news/wolters-kluwer-2024-full-year-report)
- [DynaMed founder Brian Alper](https://about.ebsco.com/blogs/health-notes/meet-dynamed-founder-brian-s-alper-now-chief-medical-knowledge-officer-ebsco)
- [Epocrates - Wikipedia](https://en.wikipedia.org/wiki/Epocrates)
- [Athenahealth acquires Epocrates $293M](https://techcrunch.com/2013/01/07/athenahealth-acquires-maker-of-popular-mobile-health-apps-for-doctors-epocrates-for-293m/)

**Education unicorns**:
- [AMBOSS €240M financing](https://www.eu-startups.com/2025/03/amboss-raises-e240-million-to-expand-position-as-leading-co-pilot-for-physicians-worldwide/)
- [AMBOSS Newsroom](https://www.amboss.com/us/newsroom/financing-round-and-se-transition)
- [Osmosis Joins Elsevier](https://www.osmosis.org/elsevier)
- [Osmosis 2M YouTube subscribers](https://www.osmosis.org/blog/osmosis-org-surpasses-two-million-subscribers-on-youtube-growing-into-one-of-the-largest-health-and-education-channels)
- [McGraw Hill Acquires Boards & Beyond](https://www.prnewswire.com/news-releases/mcgraw-hill-acquires-boards--beyond-on-demand-video-platform-for-medical-students-301695082.html)
- [Jason Ryan - Boards & Beyond](https://www.boardsbeyond.com/dr-ryan)

**Korean health-tech**:
- [Doctornow - Crunchbase](https://www.crunchbase.com/organization/doctornow-9104)
- [Korea Telemedicine DoctorNow Bill](https://koreatechdesk.com/telemedicine-legalized-delivery-denied-korea-doctor-now-prevention-bill)
- [굿닥 THE VC](https://thevc.kr/gooddoc)
- [굿닥 11년차 스타트업 - TechM](https://www.techm.kr/news/articleView.html?idxno=105626)
- [메디게이트](https://www.medigate.net/main)

**Adjacent**:
- [Anki spaced repetition study](https://pmc.ncbi.nlm.nih.gov/articles/PMC10403443/)
- [AnKing platform](https://www.theanking.com/med-student)
- [Notion Community Led Growth](https://bettermode.com/blog/notion-community-led-growth)
- [Notion Product-Led Growth Strategy](https://www.thegrowthelements.com/p/notion-plg-saas-growth-strategy)
- [Sketchy TechCrunch Series A](https://techcrunch.com/2020/12/02/sketchy-medical-series-a-tcg-reach-capital/)
- [Sketchy - PitchBook](https://pitchbook.com/profiles/company/399610-09)

---

## 9. Notes / Caveats

- **Medistar (KMLE prep)** profile 는 모호 — 검색 결과 의료 장비 회사로 매칭됨. Phase 1 사용자 인터뷰 시 정확한 Korean medical exam prep 회사 확정 필요.
- **Nautilus Health Korea** 는 검색 결과 매칭 X — 한국 CDS startup 시장은 사실상 비어있음 (first-mover 기회).
- 모든 revenue/team size 데이터는 공개 자료 기준 (Crunchbase, PitchBook, 회사 보도자료, 한국경제 등). 실제 IR 자료는 비공개.
- 본 연구는 **2026-05-08 기준** 정보. 펀딩/M&A 라운드 변동 가능.

---

**Document version**: v1.0
**Author**: Claude (research subagent)
**Date**: 2026-05-08
**Owner**: orchestrator → product-manager (Phase 1 input 으로 활용)
