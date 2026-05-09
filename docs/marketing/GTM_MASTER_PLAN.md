# GTM 마스터 플랜 — 6 마케팅 리포트 종합

> **목적**: 6개 마케팅팀 specialist 가 동시 산출한 3,973줄 분석을 단일 sprint plan 으로 통합. 코드 (28 commits Sprint 0-3B + 1861 tests + LIVE) 위에 쌓는 **Go-to-Market Phase 1 launch plan**.
> **작성일**: 2026-05-09
> **연관 (각자 클릭)**: [BRAND_NAMING](BRAND_NAMING.md) · [COMMUNITY_STRATEGY](COMMUNITY_STRATEGY.md) · [CONTENT_SEO](CONTENT_SEO.md) · [GROWTH_ACQUISITION](GROWTH_ACQUISITION.md) · [PRICING_MONETIZATION](PRICING_MONETIZATION.md) · [VISUAL_BRAND](VISUAL_BRAND.md)

---

## 0. TL;DR (한국어 30초)

- **Brand**: **Chamie** (차미) — invented Korean DNA, .com + .io + .kr trifecta free, medical/SaaS class clean (best-of-options 정직 평가)
- **Visual**: Pretendard Variable + DS01 token + coral `#FF6B57` secondary + 추상 gradient orb logo (의료 cliché 회피 → SaMD 안전)
- **Pricing**: 5 tier (Free / 학생 ₩7,900 / 전공의 ₩14,900 / 전문의 ₩29,900 / 의국 5+seats -30%), 14-day reverse trial, R1 50% forever-lock
- **Growth**: 카톡 organic + 메디게이트 + 의대 동아리 — Month 1, MAU **5,000 (6개월)** 목표
- **Content**: Naver-first SEO (60-70% 한국 의료 검색 점유) + 24 blog + 12 Shorts + 6 PR
- **12-month ARR (보수)**: ₩159M (~$115K) / 1,250 paid

---

## 1. Convergence — 6 리포트가 동시에 가리키는 곳

| 신호 | Brand | Community | Growth | Content | Pricing | Visual | 결론 |
|---|---|---|---|---|---|---|---|
| **Top 채널 = 카톡 + 메디게이트 + 의대동아리** | — | ✓ #1 | ✓ #1 | — | — | — | **Month 1 Day 1 시작** |
| **AMBOSS-style lifecycle bridge** | — | ✓ | ✓ | — | ✓ R1 forever-lock | — | **핵심 monetization 전략** |
| **Pretendard + DS01 token 일관성** | ✓ | — | — | — | — | ✓ token reuse | **즉시 적용** |
| **Naver-first SEO** | — | ✓ | ✓ | ✓ #1 | — | ✓ Naver 미리보기 | **Google 부차** |
| **Crisis protocol (PA/사태/저작권/SaMD)** | ✓ | ✓ | — | ✓ | ✓ | ✓ | **모든 surface 적용** |
| **의료 cliché 회피 (적십자/맥박)** | ✓ | — | — | — | — | ✓ orb logo | **App Review 안전** |
| **Korean PHI 19조 / KMLE 시즌 align** | — | ✓ | ✓ | ✓ | — | — | **Sept-March = peak** |

**핵심 통찰**: 6 분야가 모두 **"Founder-led Phase 1 (3개월) → Paid amplification Phase 2 (3-6개월) → Partnership Phase 3 (6-12개월)"** 동의. Bootstrap 친화적 + AMBOSS 모델.

---

## 2. Phase 1 Launch — 첫 90일 (10주)

### Week 1 — Foundation Day 1-7

#### Day 1 (Darren 직접)
1. ✅ Cloudflare guideone.pages.dev 정리: guideone.com 제거 (남의 도메인), Pro → Free 다운그레이드
2. **Chamie** 도메인 구매: chamie.com + chamie.io + chamie.kr (Cloudflare Registrar)
3. **rebrand wave** 빌드 에이전트 위임: 코드베이스 `GuideOne` → `Chamie` 일괄 교체
4. Cloudflare Pages → Custom Domain 추가 → `chamie.com` 라이브
5. 메디게이트 + 메디스태프 의사 인증 가입 (≤24h SLA)

#### Day 2-3 (Darren)
6. 카톡 단톡 3개 활성화: 본인 학번방 / 의국방 / 친한 동기방
7. brunch 첫 글 발행: "회진에서 5초 안에 가이드라인 찾는 법"
8. 메디게이트 첫 게시글: 자기 소개 + Chamie 데모 GIF

#### Day 4-7 (Darren)
9. **5명 1:1 데모** — 본과 4학년 / R1 / R3 (Persona 각 1-2명)
10. 카톡 봇 link share 테스트
11. App Store + Play Store 첫 등록 (개발자 계정 ₩170,000)
12. KMA 면허 인증 신청 (HM01 의 manual 검증)

**Week 1 KPI**: 8명 의사 face-to-face 데모 + brunch 첫 글 100 view + 메디게이트 게시글 reply 5+

---

### Week 2-4 — Organic Engine

| 작업 | Owner | 기준 |
|---|---|---|
| **6 PR pitches** 발송 (의협신문/청년의사/메디게이트/메디칼타임즈/데일리메디 + 1) | Darren | 3 placement 목표 |
| **Naver 블로그** 첫 4 글 (Top 5 SEO 키워드 중 4개) | Content agent | 글당 1500단어 |
| 카톡 데모 5건 / 주 | Darren | 분과별 covered |
| **의대 동아리 1교 closing** (서울/연세 우선) | Darren + partnership agent | ₩30만 sponsorship |
| KOL micro 1명 영상 collab 제안 | Darren | free Pro + ₩50만 budget |
| **카톡 supplier list** 정리 — 학번/의국/병원 50개 단톡 매핑 | Darren | 리스트화 |
| **YouTube Shorts 3개** 발행 | Visual + Content | 60-90s |

**Week 4 KPI**: install 200 / MAU 80 / DAU 15 / 의대 1교 closed / brunch 1500 view

---

### Week 5-8 — Amplification

| 작업 | 비용 |
|---|---|
| **메디게이트 sponsored post 1개월** | ₩300-500만 |
| 의대 동아리 추가 2-3교 | ₩60-90만 |
| **KOL 영상 collab 1건 발행** | ₩200-300만 |
| **Naver 블로그 + 카페 12개 글 누적** | 시간 투자 |
| YouTube Shorts 6개 + 하나 viral seed | 시간 |
| **App Store ASO** (스크린샷 5 + 설명 + 키워드) | 시간 |
| **반환 trial / referral 메커니즘** 활성화 (라운드별 build) | 코드 |
| Press placement 2-3 건 | 시간 |

**Week 8 KPI**: install 800 / MAU 350 / DAU 70 / paid 30 (8% conv) / earned media 2

---

### Week 9-12 — Scale Test

| 작업 | 목표 |
|---|---|
| **메디게이트 sponsored** 연장 또는 다른 채널 비교 (메디스태프 광고, 의대 학생회 sponsorship) | A/B test |
| 의대 동아리 4-8교 closed (Top 8 모두 도전) | 의대생 1,600 |
| **KMLE 시즌 align** (12월 직전 — 학생 conversion peak) | 학생 paid surge |
| KOL 1명 + 추가 micro 2명 collab | viral 확산 |
| Naver 블로그 24개 글 누적 + Top 5 키워드 1+ Top 10 ranking | SEO 자산 |
| 첫 사용자 인터뷰 5명 (Persona 각 1) | 다음 wave 우선순위 |

**Week 12 (90-day) KPI**: install 1,500 / MAU 800 / DAU 160 / paid 80 / earned media 3 / 의대 8교

---

## 3. Phase 2 Plan — Month 4-6 (Paid Scale)

| 영역 | Phase 2 작업 |
|---|---|
| Channel | 메디게이트 sponsored 항상 on, 카카오 검색 광고 ABTest, YouTube pre-roll 한국 의학 채널 |
| Content | 24 blog 누적 (continuous), YouTube Shorts → long-form 1-2개, KMA 학술대회 발표 (KCONNECT/KCONOS) |
| Pricing | 14일 reverse trial 결과 기반 가격 finalize, 의국 단체 -30% 출시, 카톡 양방향 referral 활성화 |
| Community | 분과별 카톡 채널 운영 (응급의학/내과/가정의학), 사용자 인터뷰 12명 누적, KOL 5명 |
| Visual | Brand guideline 1.0 freeze, 마케팅 자산 라이브러리 정리 |

**6-month KPI**: install 5,000 / MAU 2,500 / paid 200 (8% conv) / MRR ₩4M / earned media 6

---

## 4. Phase 3 — Month 7-12 (Partnership + B2B)

| 영역 | Phase 3 작업 |
|---|---|
| Partnership | 학회 (KAMS / KSEM / KAFM / KSC / KSN) sponsorship + 공식 endorsement 제안 |
| B2B | 의국 단체 결제 (5+ seats) 본격 운영 — 영업 motion 추가 |
| Hospital | 대학병원 1개 PoC (서울대/아산/삼성/세브란스/카톡) — HM02-04 multi-tenant 활용 |
| Content | 영문 콘텐츠 시작 (글로벌 의대생 진출 단계) |
| Product | Sprint 4+ — 사용자 인터뷰 결과 반영 features |

**12-month KPI**: install 10K+ / MAU 5K / paid 1,250 (8%) / **MRR ₩13.2M / ARR ₩159M** / 학회 1개 endorsed

---

## 5. Brand Identity Spec — Chamie

### 5.1 이름
- **Chamie** (차미 / CHAH-mee)
- 어원: 참 (truth/genuine, Korean) + ie (diminutive, friendly)
- 회사명: **Chamie Inc.** 또는 **Chamie Lab**
- 도메인: chamie.com (primary) + chamie.io (tech) + chamie.kr (한국)

### 5.2 한 줄 포지셔닝
> "Chamie 는 한국 의대생·전공의·임상의를 위한 임상 길잡이 — 가이드라인, 점수, 보험, 학습을 5초 안에 잇는 모바일 동반자."

### 5.3 타겟 페르소나 (4)
- 본과 3-4학년 (KMLE prep, 회진 첫 경험)
- 인턴 PGY-1 (응급/술기/약물 dose)
- 전공의 R1-R4 (분과 보드 시험, 외래/입원)
- 전문의 (외래 5분, 가이드 update, CME)

### 5.4 Brand voice
| 영역 | 톤 |
|---|---|
| 면책·법적·점수 결과·약물 dose | **정형체** ("○○○로 분류됩니다", "○○○ 출처") |
| 환영·empty state·streak 격려·학습 nudge | **친근체** ("선생님, 오늘도 1탭 더!", "꾸준히 쌓는 중") |
| Crisis (PA/사태/저작권) | **신중체** (사실 기반, 대응 절차 안내) |

### 5.5 가격 tier 이름 (Chamie 의학 career 단계)
| Tier | 이름 | 가격 | Persona |
|---|---|---|---|
| Free | **Chamie Open** | ₩0 | Visitor |
| Student | **Chamie Class** | ₩7,900/월 | 의대생 |
| Resident | **Chamie Ward** | ₩14,900/월 | 인턴/전공의 |
| Specialist | **Chamie Practice** | ₩29,900/월 | 전문의 |
| Enterprise | **Chamie Hospital** | 문의 | 대학병원/의국 |

### 5.6 Visual primitives
- **Primary**: DS01 clinical blue (`oklch(0.55 0.20 250)` ≈ #0F62FE)
- **Secondary marketing only**: coral `#FF6B57` (oklch(0.68 0.18 30))
- **Tertiary KR cultural**: 모시 white, 이순신 청록, 청자색 (PDF/의뢰서 only)
- **Logo**: abstract gradient orb (Direction C — primary → brand teal, rounded square + curved interior notch)
- **Font**: Pretendard Variable (Korean government 표준)
- **Slogan seed**: "**우리 의국 카드 어디 있어? — Chamie 에**"

---

## 6. Risk Register — 통합

| # | Risk | Owner | Mitigation |
|---|---|---|---|
| 1 | **Chamie TM 추가 conflict 발견** (속닥 가능) | Brand v3 | 변리사 ₩330,000 KIPRIS 정밀 검색 + USPTO TESS, 출원 시작 |
| 2 | **App Store 의료 cliché 거부** (적십자 등) | Visual | gradient orb 사용 (의료 X 형태) — 이미 mitigation |
| 3 | **PA-전공의 갈등 영향** | Community | 중립적 stance, 정치 발언 X, 학술 콘텐츠 only |
| 4 | **의료법 21조의2 / PIPA / 19조 위반** | Legal | F350 ESLint 룰 + DisclaimerFooter + 변호사 자문 |
| 5 | **저작권 분쟁 (학회 가이드라인)** | Content | 메타데이터만 + deep-link, 본문 0 byte |
| 6 | **MAU 미달 (5K)** | Growth | Phase 2 paid 가속, 의대 동아리 추가 (목표 8교) |
| 7 | **Free→paid 전환 8% 미달** | Pricing | A/B test (가격 / trial 길이 / annual 할인) |
| 8 | **카톡 PHI 송신 사용자 의식 부족** | Community | 의료법 19조 안내 콘텐츠 시리즈 |
| 9 | **메디스태프/메디게이트 정책 변화** (광고 metric) | Community | 채널 다변화 — Naver 카페 + Instagram 백업 |
| 10 | **Pretendard 폰트 라이센스** | Visual | OFL 1.1 commercial OK ✅ |

---

## 7. 다음 단계 (즉시 실행 — Day 1)

### Darren (1시간 작업)
1. Cloudflare guideone.com 제거
2. Pro → Free 다운그레이드
3. Cloudflare Registrar 에서 chamie.com + chamie.io 동시 구매 (~$50/년)
4. 메디게이트 / 메디스태프 의사 인증 시작

### Code (에이전트 위임)
5. **Rebrand wave** — 빌드 에이전트가 코드베이스 `GuideOne` / `guideone` → `Chamie` / `chamie` 일괄 교체 (1회)
6. Pages → Custom Domain `chamie.com` 추가
7. App icon Direction C 디자인 (orbital gradient — 외부 디자이너 또는 AI 자동 생성)
8. Landing page 재작성 (Content agent draft 기반)

### Marketing 작업 첫주 (Darren + 에이전트)
9. brunch 첫 글 + 메디게이트 첫 게시글 (Content agent draft)
10. 카톡 데모 5건 (Darren 본인)
11. 의대 동아리 1교 cold outreach (Community agent template)
12. KOL micro 1명 cold DM (Community agent template)

---

## 8. Decision Log

- **2026-05-09**: 6 마케팅팀 specialist 동시 실행 → 3,973줄 산출 → 본 종합 plan
- **Brand**: Chamie 채택 (Klivo 거부 후 v2 재실행, 8 신규 후보 모두 conflict 검출)
- **검토 대상**: Darren (최종 Yes/No), legal-counsel (변리사 자문), product-manager (rebrand 영향)
- **다음 갱신**: Day 30 (Week 4) launch 후 첫 review

---

*작성: orchestrator · 검토: Darren + 6 specialist agents · 다음 갱신: Week 4 review*
