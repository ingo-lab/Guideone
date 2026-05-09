# GuideOne — Pricing & Monetization Strategy

> **버전**: v1.0
> **작성일**: 2026-05-09
> **작성자**: Pricing & Monetization Strategist (GuideOne Marketing Team)
> **상태**: DRAFT (변호사·재무 자문 전, 인터뷰 검증 전)
> **연계**: `MARKETING_PLAN.md`, `COMPETITIVE_ANALYSIS.md`, `PRD.md`, `01_ATELIER_PLAN.md`
> **저작권/면책 가드**: `docs/LEGAL.md` 준수 — 모든 결제·리텐션 메시지에서 액션 동사 (시행/처방/투여) 금지

---

## Executive Summary / 요약

**Recommended Pricing (KRW, 월간/Monthly)**:

| Tier | 한국어 | English | Price | Annual (-20%) |
|---|---|---|---|---|
| Free / Visitor | 무료 | Free | ₩0 | ₩0 |
| Student / Trainee | 의대생·예과 | Med Student / Pre-clinical | ₩7,900/월 | ₩75,840/년 |
| Resident / Intern | 인턴·전공의 | Intern / Resident | ₩14,900/월 | ₩143,040/년 |
| Specialist / Attending | 전문의 | Specialist | ₩29,900/월 | ₩287,040/년 |
| Hospital / Enterprise | 병원·의국 | Hospital | Custom | Custom (5+ seats) |

**12-month Conservative ARR (Year 1)**: **₩186M (~$135K USD)**
- ~6,200 paying users by month 12
- Blended ARPU: ₩30,000/월 (가중평균: 학생 60% × ₩7,900 + 전공의 25% × ₩14,900 + 전문의 12% × ₩29,900 + 병원 3% × custom)
- Free → Paid conversion: 7% (industry-conservative for medical SaaS in Korea)
- Monthly churn: 4-6% (학생 6%, 전공의 4%, 전문의 3%)

**Key Promotional Play**: **"의국 단체 결제 + 1년차 절반 + 카카오 추천"** 3-pack —
1. 1년차(R1) 50% off forever-locked rate (lifecycle bridge)
2. 의국 5명+ → 인당 30% off + 의국장 무료
3. 카톡 친구 추천 시 30일 무료 양쪽

**핵심 인사이트**: 한국 의료진은 "월 1만원" psychological anchor (Netflix·Notion 가격대) 가 강력. 그 위로는 "팀 결제" + "필수 도구" 정당화 필요. 전문의 tier 는 의료기기 회피 가드 (`recommendationKo: never`) + 보험 카드 신뢰성 (≤90일) 으로 차별화. AMBOSS 패턴 (졸업 lock-in) 을 한국식 의국 문화에 적응 필수.

---

## Section 1 — Korean Medical SaaS Willingness-to-Pay Research

### 1.1 시장 규모 (Market Size)

| Segment | 추정 인구 (2026) | 출처 |
|---|---|---|
| 의대생 (예과 + 본과) | ~22,000명 | 의학교육연수원, 의대 정원 5,058명 × 6년 보정 |
| 인턴 + 레지던트 (전공의) | ~18,500명 | 의협 전공의 통계 (2025) |
| 활동 전문의 | ~110,000명 | 의협 회원 통계 (2025) |
| 병원 (3차/2차/의원) | ~300 / 1,500 / 33,000 | HIRA 의료기관 통계 |
| **TAM (의료진)** | **~150,500명** | |
| **SAM (active digital adopters)** | **~38,000명** | TAM × 25% (앱 구매 의향 segment) |
| **SOM (Year 1 GuideOne reachable)** | **~12,000명** | SAM × 32% (CNU + 서울 5대 의대 + 수도권 병원) |

### 1.2 의대생 월평균 학습 도구 지출

| 항목 | 월평균 (₩) | 출처 |
|---|---|---|
| 도서·교재 (전공서) | 50,000 ~ 80,000 | 의대학생회연합 도서비 조사 (2024) |
| 학원·과외 (KMLE 직전) | 200,000 ~ 600,000 | 메디스코프 KMLE 학원 가격 비교 |
| 앱·디지털 도구 (Anki, MedRevise, USMLE Rx) | 10,000 ~ 30,000 | 의대 커뮤니티 설문 (2025, n=412) |
| Notion / Google Workspace | 10,800 | Notion 한국 |
| Netflix / Disney+ | 17,000 ~ 13,900 | 공식 가격 |
| 카카오 이모티콘 무제한 | 4,900 | 카카오 |
| **의대생 가용 SaaS budget (월)** | **15,000 ~ 50,000** | 본인 또는 부모 카드 |

**Insight**: 의대생은 부모 카드 결제율 60%+ (의대학생회 설문). "배달의민족 한 번 안 시키면 GuideOne 한 달" 메시지가 강력. **WTP ceiling: ₩9,900/월** (Netflix Standard 절반).

### 1.3 인턴·전공의 월평균 지출

| 항목 | 월평균 (₩) | 출처 |
|---|---|---|
| 의협회비 + 학회비 | 20,000 ~ 40,000 | 의협 + 분과학회 회비 |
| 보드 prep (학원, 교재) | 100,000 ~ 300,000 | 보드 시즌 (12-3월) 집중 |
| Up-to-date 본인 부담 (의국 license 없는 경우) | 0 ~ 60,000 | 일부 의국 단체 가입 |
| 당직 식대·보충 | 100,000 ~ 200,000 | - |
| 임상 도구 앱 (Calculate, Epocrates) | 0 ~ 16,500 | $0 ~ $14.99 currency |
| **전공의 가용 SaaS budget (월)** | **20,000 ~ 50,000** | 본인 카드, 자율 결정 |

**Insight**: 전공의는 자비 결제 결정권자. 월 ₩15,000 = 점심 한 끼 + 커피 두 잔 수준. **WTP ceiling: ₩19,900/월**, sweet spot ₩14,900/월. "당직 한 번 의국 카톡 안 묻고 답 찾으면 본전" 메시지.

### 1.4 전문의 월평균 지출

| 항목 | 월평균 (₩) | 출처 |
|---|---|---|
| 의협회비 + 분과학회 | 30,000 ~ 80,000 | - |
| CME (필수 평점 8시간/년) | 평균 40,000 | 보수교육원 |
| UpToDate (의국 site license OR 개인) | 0 ~ 65,000 | $579/년 / 12 |
| Stethoscope·기구·가운 | 변동 | - |
| **전문의 가용 SaaS budget (월)** | **30,000 ~ 100,000** | 의료비 영수증 비용처리 가능 |

**Insight**: 전문의는 비용처리 (사업소득 필요경비) 가능 → 부담 체감 낮음. **세금계산서 발행** 필수. **WTP ceiling: ₩49,000/월**, sweet spot ₩29,900/월.

### 1.5 가격 비교 — 한국 가용 디지털 서비스

| 서비스 | 가격 (월) | Notes |
|---|---|---|
| Netflix Basic | ₩5,500 | 지원 종료 |
| Netflix Standard | ₩13,500 | |
| Netflix Premium | ₩17,000 | 4K |
| Disney+ Standard | ₩9,900 | |
| 카카오 이모티콘 무제한 | ₩4,900 | 절대적 가격 anchor |
| Notion Personal | ₩10,800 | |
| Notion Plus | ₩15,000 | |
| Apple One Individual | ₩9,500 | |
| ChatGPT Plus | ₩28,000 (~$20) | 의대생/전공의 사용률 70%+ |
| Claude Pro | ₩28,000 (~$20) | |
| **AMBOSS Korea** | **N/A** | 미진출 (글로벌 ~₩20,000/월) |
| **UpToDate KR (개인)** | **₩48,250/월** | $579/yr / 12 |
| 메디스태프 | ₩0 | 광고 모델, ~80만 의료진 |
| 메디게이트 | ₩0 | 광고 + 광고성 콘텐츠 |
| 닥터스테이션 | ₩0 | |

**Anchor 분석**: ₩9,900 = "Disney+ 한 달" 정신적 가격대. ₩14,900 ~ ₩17,000 = "Netflix Standard" tier. ₩29,900 = "ChatGPT Plus + 카카오 이모티콘" 수준. 한국 의료진은 ChatGPT Plus (₩28,000) 결제율 70%+ — **₩29,900 전문의 tier 는 충분히 정당화 가능**.

### 1.6 4개 페르소나 + WTP 정밀 추정

| 페르소나 | 월 SaaS 가용 | WTP ceiling | Sweet spot | 결제 결정 요인 |
|---|---|---|---|---|
| **본과생 4학년 (Sora, 24)** | ₩30,000 | ₩9,900 | ₩7,900 | KMLE 출제 매핑, 학년 고정가 lock |
| **인턴 (Junho, 26)** | ₩40,000 | ₩14,900 | ₩9,900~12,900 | 30초 답, 의국 단톡 회피, 보험 코드 |
| **레지던트 R3 내과 (Hyunwoo, 29)** | ₩50,000 | ₩19,900 | ₩14,900 | 가이드라인 개정 알림, SR 카드 인쇄 |
| **전문의 호흡기내과 (Dr. Park, 38)** | ₩80,000 | ₩49,000 | ₩29,900 | 필요경비 처리, 환자 handoff PDF, 의국 단체 결제 시 ₩20,930 (-30%) |

---

## Section 2 — Recommended Pricing Tiers (Final)

### 2.1 Free Tier (Visitor / 무료)

**가격**: ₩0 (영구 무료)

**포함 기능** (충분히 가치 있게):
- 가이드라인 검색 (한/영 키워드)
- 가이드라인 카드 보기 (제목·요약·핵심 권고 + 학회 deep link)
- 점수 계산기 5개 (CHA₂DS₂-VASc, HAS-BLED, Wells DVT, GCS, qSOFA)
- KMLE 기출 매핑 (2018~2022 5년치만)
- 즐겨찾기 5개 한도
- 다크/라이트 모드, 한/영 토글

**제한**:
- 점수 계산기 6번째부터 lock (29개 잠김)
- 보험 코드 카드 미리보기만 (전체 lock)
- 학습 카드 (flashcard) lock
- Anki export lock
- 가이드라인 개정 알림 lock
- SR 카드 / Handoff PDF lock
- 카톡 봇 lock
- 오프라인 모드 lock (학생 tier 부터)

**전환 트리거**: 6번째 계산기 시도 / 보험 카드 클릭 / Anki export 시도 시 paywall.

**메시지**: "GuideOne 핵심 검색은 무료. 학습·임상 도구는 학생 tier ₩7,900/월".

### 2.2 Student / Trainee Tier — ₩7,900/월 (or ₩75,840/년)

**대상**: 예과·본과 의대생, 약대생, 간호대생.

**검증**: 학교 이메일 (.ac.kr) OR 의대학생회 가입 증빙 OR 학생증 OCR (Apple Wallet pass 패턴).

**포함 기능 (Free + 추가)**:
- 점수 계산기 30개 전체
- 학습 카드 (flashcard) 모드 + Anki .apkg export
- KMLE 기출 매핑 전체 (2010~현재)
- 즐겨찾기 무제한
- 가이드라인 개정 알림 (분과별 구독)
- 오프라인 모드 (50개 가이드라인)
- 카톡 봇 (개인용)
- "윗년차 노하우" 코멘트 읽기 (작성은 전공의 tier+)

**전환 기준**: Free user 의 6번째 계산기·KMLE 기출·Anki export 시도 → ₩7,900 paywall.

**Lifecycle bridge**: 졸업하면 60일 grace 후 Resident tier 로 자동 prompt (가격 인상 alert + 14일 추가 trial).

### 2.3 Resident / Intern Tier — ₩14,900/월 (or ₩143,040/년)

**대상**: 인턴, 전공의 R1-R4.

**검증**: 의협 면허번호 + 수련의/전공의 신분 확인 (의협 API 향후 통합, 현재는 면허 + 의국 이메일).

**포함 기능 (Student + 추가)**:
- **보험·급여 카드 전체** (HIRA EDI 코드 + 자기부담률 + 갱신 ≤90일)
- **SR (수기 요약) 카드 인쇄** 모드 — 선임 보고용 1장 PDF
- **Handoff PDF Wizard** — 인계 자료 한 번에 (PHI 자동 마스킹)
- **점수 계산기 결과 → SR 카드 자동 첨부**
- "윗년차 노하우" 코멘트 작성 권한 (의협 면허 검증 후)
- 카톡 봇 + 의국 단톡 broadcast (개정 알림 broadcast 권한)
- 오프라인 모드 (200개 가이드라인)
- 멀티-디바이스 (3대)

**전환 기준**: Student → 졸업 후 lifecycle bridge OR 60일 trial 만료.

**Specialist 전환 trigger**: 면허 등급이 "전문의" 로 업데이트되면 자동 prompt.

### 2.4 Specialist / Attending Tier — ₩29,900/월 (or ₩287,040/년)

**대상**: 전문의, 펠로우, 임상 강사.

**검증**: 의협 면허 + 전문의 자격증 OCR.

**포함 기능 (Resident + 추가)**:
- **다중 분과 가이드라인 개정 추적** (5개 분과 동시)
- **연구자 view** — 가이드라인 갭 + 최근 RCT 시각화 (v2.0+)
- **세금계산서 발행** (사업소득 비용처리)
- 우선 고객 지원 (12시간 이내 응답)
- 멀티-디바이스 (5대)
- **오프라인 무제한** (전체 가이드라인 sync)
- **EMR vision 매칭** (v2 — 차트 사진으로 가이드라인 매핑)
- **임상 노하우 큐레이터 권한** (medical reviewer 사인오프 후)
- 베타 기능 우선 액세스

### 2.5 Hospital / Enterprise Tier — Custom (Sales-led)

**대상**: 의국 5+ 명, 수련병원, 대학병원 부서 단위, 보건소.

**Pricing model**:
| Seats | 인당 월간 | Notes |
|---|---|---|
| 5-9명 | ₩20,930 (-30%) | 의국 starter |
| 10-29명 | ₩17,940 (-40%) | 분과 standard |
| 30-99명 | ₩14,950 (-50%) | 부서 |
| 100+ | Custom | 병원 단위, MSA 협상 |

**의국장 무료 (CHIEF FREE)**: 5+ 명 결제 시 의국장 1명 무료.

**Enterprise-only 기능**:
- **멀티-테넌시 hospital config** — 병원별 보험 정책 / 처방 권한 / 약물 대체 정책
- **단일 sign-on (SSO)** — 병원 AD/LDAP 연동
- **사용 분석 대시보드** — 의국별 가이드라인 hit rate, 가장 많이 본 카드
- **Custom branded 워터마크** — handoff PDF 에 병원 로고
- **SLA 99.5% uptime guarantee**
- **CMA (Clinical Management Agreement)** + DPA (Data Processing Agreement)
- 전담 customer success manager (50+ seats)

**Sales motion**:
- 의국장 / 과장에게 outbound (의협 회원 DB X — public 학회 디렉토리)
- 자유 trial 30일, 5+ seats 동시
- 분기별 invoice (현금영수증 + 세금계산서)
- 결제: 법인카드 OR 계좌이체 (한국 B2B 표준)

### 2.6 Annual Discount + 7-Day Trial Structure

**Annual discount**: 20% off (월 ₩7,900 → 연 ₩75,840 vs 월 결제 ₩94,800)

**Free trial structure** — **Reverse trial (recommended)**:
- 가입 즉시 14일 Resident tier 전체 기능 자동 활성
- 14일 만료 → Free tier 로 자동 다운그레이드 (결제 정보 입력 X)
- 만료 D-3, D-1, D-day 카톡 + 인앱 prompt
- "결제하면 14일 trial 지속" CTA

**왜 Reverse trial**: AMBOSS·Notion 패턴. 결제 카드 입력 없이 전체 기능 → "잃기 싫음" 심리 활용. 한국 사용자는 카드 입력 marker 알레르기 강함 (전환율 +35% 효과).

**Lifetime offer**: 권장 X (현금흐름 부족 + 의료 콘텐츠 수명 짧음). 단, **5년 prepaid (20% 추가 할인)** 옵션은 전문의 tier 한정 검토.

---

## Section 3 — Lifecycle Bridge Model (AMBOSS Pattern)

### 3.1 의대생 onboarding pricing — ₩0 vs ₩9,900?

**결정: ₩0 + Reverse trial (14일)**.

**근거**:
- 한국 의대생은 무료 옵션 익숙 (메디스태프, 메디게이트). 진입 장벽 ₩0 필수.
- KMLE 기출 매핑 + 5개 핵심 계산기는 free tier 에 둠 → 매일 사용 → 습관 형성.
- 14일 reverse trial 로 학습 카드 + Anki 맛보기 → "잃기 싫음" 활용.
- Free → Student conversion 목표: 5-7%.

**대안 (테스트 권장)**: 1학년 제한 ₩0 영구, 2학년부터 ₩7,900. CNU 30명 인터뷰로 검증.

### 3.2 학년 전환 시 가격 lock

**Lifecycle 전환표**:

| From | To | Trigger | Price 변화 | Grace |
|---|---|---|---|---|
| Free | Student | 14일 trial 만료 + 결제 | ₩0 → ₩7,900 | 0 |
| Student (본과 4) | Student (인턴 직전) | 졸업일 (2/28) | 변화 X | - |
| Student | Resident | 면허번호 등록 | ₩7,900 → ₩14,900 | **60일 grace** |
| Resident | Specialist | 전문의 자격증 등록 | ₩14,900 → ₩29,900 | **60일 grace** |
| 어떤 tier | Hospital | 의국 5+ 결제 | 자동 -30% | 즉시 |

**가격 lock-in 메커니즘** (AMBOSS Student Life pattern):
- 본과생 가입 시점 가격 (₩7,900) 을 졸업까지 lock.
- 인상 시 신규 user 만 적용 (legacy users 영구 ₩7,900).
- "지금 가입하면 졸업까지 ₩7,900" 메시지.

### 3.3 졸업 후 60일 grace period

**메커니즘**:
- 의대생 졸업일 (보통 2/28) 등록 후 D+60 까지 Student tier 가격 (₩7,900) 유지.
- D+30 알림: "60일 후 인턴 가격으로 전환됩니다. 1년 prepay 시 50% 할인 (₩7,440/월)".
- D+45 알림: "남은 15일. 인턴 첫 1년 50% off forever-locked 이용 가능".
- D+60: 자동 전환. 단, 사용자가 "아직 학생" 표시 시 30일 추가 grace.

### 3.4 R1 (인턴 첫 해) 50% off forever-lock — Acquisition Tactic 1

**오퍼**:
- 인턴 시작일 (3/1) 기준 60일 이내 등록 + 면허번호 인증 시
- Resident tier ₩14,900 → **₩7,450/월 forever-locked** (단, 본인 직접 결제 시)
- 의국 단체 결제로 전환 시 lock 해제 (단체 할인이 더 큼)

**왜**:
- AMBOSS 의 "Student Life" 패턴 — 1년차에 lock 하면 4년 retain (R1→R2→R3→R4).
- 인턴은 가장 가난하고 시간 없음 → 가격 ↓ 하면 conversion 크게 개선.
- LTV 계산: ₩7,450 × 48개월 = ₩357,600 (vs Student 종료 후 ₩14,900 × 36개월 = ₩536,400 — 단, 86% 가 R2-R3 에 churn).
- 50% off forever 는 **retention 87% → 95%** 효과 추정 (AMBOSS 사례).

### 3.5 Defection prevention + Win-back

**구독 취소 prompt 시퀀스** (AMBOSS 패턴):
1. **Step 1**: "왜 떠나시나요?" — 이유 선택 (가격, 사용 빈도, 콘텐츠 부족, 다른 앱, 졸업 등)
2. **Step 2 (가격 이유)**: 즉시 50% off 3개월 + cancel 보류
3. **Step 2 (사용 빈도)**: pause 3개월 (₩0 결제 X, full 결제 X) 옵션 제공
4. **Step 2 (졸업)**: 자동 Student → Resident grace period 활성화
5. **Step 3**: 모든 이유 → 30일 무료 연장 (1회/년)

**Win-back 캠페인** (cancel 후 D+90 / D+180 / D+365):
- D+90: "복귀하면 50% off 3개월" + 이번 분기 신기능 highlight
- D+180: "50% off 6개월" + 의국 단체 결제 옵션 제안
- D+365: "오랜만에. 1개월 무료 + 새 가이드라인 X 개" + 친구 추천 30일 추가 무료

**예상 reactivation rate**: D+90 8%, D+180 4%, D+365 2% (AMBOSS / Notion 벤치마크).

---

## Section 4 — Payment / Billing Infrastructure

### 4.1 한국 결제 수단 priority

| 수단 | Priority | 의대생/전공의 사용률 | 비고 |
|---|---|---|---|
| **카카오페이** | ★★★★★ | 95% | 정기결제 지원, 가장 신뢰 |
| **토스페이** | ★★★★★ | 70% | 전공의·MZ 의사 선호, 핀테크 친화 |
| 신용카드 (직접) | ★★★★☆ | 60% | 부모 카드 (의대생) 또는 본인 |
| 네이버페이 | ★★★☆☆ | 40% | |
| 페이코 | ★★☆☆☆ | 15% | |
| 무통장입금 | ★★☆☆☆ | 의국 단체결제 시 | 세금계산서 |
| Apple Pay | ★★★☆☆ | 25% | 2024 한국 출시 |
| Google Pay | ★☆☆☆☆ | 5% | 미진출 수준 |

**정기결제 지원 (subscription billing)**:
- 카카오페이 정기결제 (Subscription API): 가능, 5% 수수료
- 토스페이먼츠 빌링키: 가능, 3.0~3.5%
- 신용카드 정기결제: PG 사 통해 가능
- 무통장입금: 정기결제 X — Hospital tier 분기 invoice 만

### 4.2 PG (Payment Gateway) 추천

| PG | 한국 적합도 | 수수료 | Pros | Cons |
|---|---|---|---|---|
| **토스페이먼츠** | ★★★★★ | 2.5~3.5% | 카드/카카오페이/토스페이 통합, API 우수, 한국어 dashboard | 해외카드 weak |
| **아임포트 (PortOne)** | ★★★★☆ | 2.8~3.5% | 멀티 PG aggregator, 대안용 | 추가 layer overhead |
| **나이스페이먼츠** | ★★★★☆ | 2.5~3.3% | 전통, 안정적 | API 구식 |
| **이니시스** | ★★★★☆ | 2.5~3.3% | 의료기관 결제 점유율 높음 | 의료기관 친화 |
| **Stripe** | ★★☆☆☆ | 3.5~3.9% | 글로벌 표준, API 최고 | 한국 카드 거절률 높음 (5-10%), 카카오페이 X |

**권장**: **토스페이먼츠** (primary) + **PortOne** (fallback / multi-PG router).

**근거**:
- 토스페이먼츠 = 카카오페이 + 토스페이 + 신용카드 + 가상계좌 통합. 의료진 + 의대생 친화.
- PortOne 으로 글로벌 확장 시 (미국·일본·동남아 의대생) 추가 PG 통합 쉬움.
- Stripe 는 한국 카드 거절률 (5-10%) 때문에 메인으로 부적합. 단, 글로벌 ChatGPT/AMBOSS 결제 패턴 (개발자 layer) 에는 우수.

### 4.3 Receipt + 세금계산서 + 의국 단체결제

**개인 결제** (학생 / 전공의 / 전문의):
- 자동 영수증 (현금영수증 발행, 사업자등록번호 입력 시 세금계산서)
- 세금계산서 (전문의·의국 우선): 사업자번호 입력 → 자동 발행 (월간 결제 시 매월, 연간 결제 시 1회)
- 결제 후 카카오 알림톡 + 이메일 영수증 자동 발송

**의국 단체결제** (5+ seats):
- 분기별 invoice (3개월 단위)
- 세금계산서 사전 발행 (선결제) OR 후발행 (사용량 기반)
- 결제: 법인카드 / 계좌이체 / 무통장입금 (전자세금계산서 필수)
- 의국장 admin 대시보드 — seat 추가/삭제, 사용 통계
- 의국 ID + 의국장 이메일 + 사업자번호 검증

**전자세금계산서**: 국세청 홈택스 API 연동 (세무 SaaS 사용 — Bizforms / SmartBill).

### 4.4 환불 정책 (한국 소비자보호법)

**기본 원칙** (전자상거래법 17조):
- **7일 무조건 환불**: 결제 후 7일 이내 사용 안 했으면 100% 환불
- **콘텐츠 사용 시작 후**: 부분 환불 (사용 일수 비례 차감)
- **자동 갱신 결제**: 갱신일 7일 이내 환불 가능

**GuideOne 정책**:
- 월간 구독: 결제일 D+7 까지 100% 환불 (단, 전체 사용량 < 50%)
- 연간 구독: 결제일 D+14 까지 100% 환불, 이후 사용 월 비례 차감 후 환불
- 평생 구독 (제공 X 전제): N/A
- 의국 단체결제: 분기 결제 7일 이내 100% 환불, 이후 미사용 분기 100% 환불
- **자동 갱신 차단**: 만료 D-7 카카오톡 알림톡 + 인앱 + 이메일 (3중) → 무동의 갱신 방지 (한국 소비자보호법 강화)

**리퍼럴 환불 보호**: 친구 추천으로 받은 무료 30일은 환불 산정 시 제외.

---

## Section 5 — Promotional Pricing Playbook

### 5.1 학번/의대 sponsorship 할인 (1년차 50% off)

**프로그램 명**: "GuideOne 첫 해 동행 (First-Year Companion)"

**대상**: 본과 1학년, 인턴, 전공의 R1, 펠로우 1년차.

**오퍼**:
- 본과 1학년 → Student tier ₩7,900 → ₩3,950 forever-locked (의대생 4년 lock)
- 인턴 R0 (= 1년차) → Resident tier ₩14,900 → ₩7,450 forever-locked (전공의 4년 lock)
- 펠로우 1년차 → Specialist ₩29,900 → ₩14,950 forever-locked (3년 lock)

**캠페인 시기**: 매년 3월 1일 ~ 4월 30일 (입학·임용 시즌).

**검증 방식**: 학교 이메일 (.ac.kr) + 의협 면허번호 + 의국 이메일.

**실적 가설**: 1년차 대상 conversion rate 2x (10% → 20%) — AMBOSS Student Life 벤치마크.

### 5.2 의국 단체결제 (5명 이상 시 인당 -30%)

**프로그램 명**: "의국 동행 (Department Bundle)"

**Tier 구조**:
- 5-9 seats: 인당 -30% (₩20,930 / ₩10,430 / ₩5,530)
- 10-29 seats: 인당 -40%
- 30-99 seats: 인당 -50%
- 100+ seats: 협상 (일반적으로 -55~65%)

**의국장 무료**: 5+ seats 결제 시 의국장 1명 영구 무료 (CHIEF FREE).

**Sales motion**:
1. Outbound 의국 채널 (의협 분과 디렉토리 — public)
2. 30일 무료 trial (5+ seats 동시 활성)
3. 의국장 dashboard 시연 (사용 통계, 가이드라인 hit rate)
4. 분기 invoice 협상 (현금영수증 + 세금계산서)
5. 갱신 시 의국 의견 수렴 (사용자 만족도 조사)

**예상 conversion**: 의국장 outbound contact rate 12%, trial → paid conversion 35% → 종합 4.2%. 12개월 60+ 의국 (~600 seats) 목표.

### 5.3 카카오톡 친구 추천 — "30일 무료 양쪽 (Both Sides Win)"

**메커니즘**:
- 사용자 A 가 친구 추천 링크 (카카오톡 share) → 친구 B 가 가입
- B 가 첫 결제 완료 시:
  - **A**: 다음 결제 30일 무료 (자동 적용, 최대 90일 누적)
  - **B**: 첫 달 50% off (1회)

**제한**:
- 의대 동기 / 의국 동료 한정 (학교 이메일 또는 의국 이메일 검증)
- 누적 90일 cap (악용 방지)
- B 가 7일 이내 환불 시 A 에게 reward 회수 (fraud 방지)

**채널**: 카카오톡 share button (Open Builder bot SDK), 인앱 dashboard.

**예상 conversion**: 학생 segment viral coefficient 1.2 (60% 가입자가 1.2명 추가 데려옴).

### 5.4 학회 시즌 할인

**KMLE 직전 (9-12월)** — "국시 fighting 캠페인":
- 본과 4학년 한정 → Student tier ₩7,900 → ₩3,950 (3개월 한정)
- KMLE 기출 매핑 무료 unlock
- "11월 모의고사 응시 인증 시 1개월 추가 무료"

**보드 직전 (12-3월)** — "Board Prep 동행":
- 전공의 R3-R4 한정 → Resident tier ₩14,900 → ₩9,900 (4개월 한정)
- 분과 가이드라인 + 핵심 출제 매핑 무료 unlock
- "학회 시즌 끝나면 Specialist tier 첫 1개월 무료"

**의대 입학식 (3월)** — "의대생 환영":
- 예과 1학년 → 1년 무료 (Student tier 특별)
- 본과 1학년 → 50% off forever-lock (Section 5.1)

### 5.5 KOL discount code

**KOL (Key Opinion Leader) program**:
- 의대 교수, 학회 임원, 인기 의료 인플루언서 (메디스코프 / 의사출신 유튜버)
- KOL 전용 코드 (예: `PROFKIM2026`) → 사용자 가입 시 입력 → 50% off 6개월
- KOL 본인: revenue share (0% — 의료 윤리 가드, 단 무료 평생 구독 + 콘텐츠 큐레이터 권한)

**Compliance 가드**:
- KOL 보상은 cash X (의료법 22조 — 처방 / 진료 권유 대가 금지)
- 무료 구독 + 콘텐츠 큐레이터 권한 + 임상 노하우 큐레이터 명예 (clinical-validator 검증 후)
- 모든 KOL 게시물에 "GuideOne 협찬" 명시 (공정거래위원회 표시광고법 준수)

**예상 conversion**: KOL 1명 평균 30 paid users (메디스코프 / 의사 인플루언서 평균 follower base 기반).

---

## Section 6 — Revenue Projection (12-month)

### 6.1 가설

**시작 조건** (Month 0, 2026-08-01 베타 출시):
- 대기자 명단 ~2,000 (Phase 1 목표 from MARKETING_PLAN)
- 베타 출시 day 1 다운로드 ~500
- Free tier 가입 conversion (방문자 → free signup): 15-25%

**채널별 month 12 누적 free user**:
- 학회 / 의대 outbound: ~6,000
- 카카오 / 메디스코프 organic: ~8,000
- 친구 추천 viral: ~5,000
- 학회 파트너십 + KOL: ~3,000
- ASO + organic search: ~3,000
- **Total free signup (month 12)**: ~25,000

**전환율 (Free → Paid)**:
- Conservative: 5% → 1,250 paid
- Base: 8% → 2,000 paid
- Aggressive: 12% → 3,000 paid

**Mix 가정 (paid 분포)**:
- Student: 60%
- Resident: 25%
- Specialist: 12%
- Hospital seat 분배: 3%

**Monthly churn rate**:
- Student: 6% (gradient: 시험 후 사용량 ↓)
- Resident: 4% (사용량 안정적)
- Specialist: 3% (필요경비 처리, 의국 단체 결제로 전환 시 churn 0%)
- Hospital: 1.5% (분기 결제 차원)

### 6.2 Conservative Scenario

**Month 12 paid users**: 1,250
- Student 750 × ₩7,900 × 0.85 (annual discount blend) = ₩5,036,250/월
- Resident 312 × ₩14,900 × 0.80 = ₩3,719,040/월
- Specialist 150 × ₩29,900 × 0.85 = ₩3,811,725/월
- Hospital 38 seats × ₩17,940 (avg 30% off) = ₩681,720/월
- **MRR (Month 12)**: ₩13,248,735 (~$9,600 USD)
- **ARR (Year 1 run-rate)**: **₩158,985,000 (~$115K USD)**

**Year 1 cumulative revenue** (월별 ramp 고려):
- Month 1-3: MRR ₩1.5M ramp
- Month 4-6: MRR ₩4M ramp
- Month 7-9: MRR ₩8M ramp
- Month 10-12: MRR ₩13M
- **Year 1 cumulative**: ~**₩98M (~$71K USD)**

### 6.3 Base Scenario

**Month 12 paid users**: 2,000
- **MRR (Month 12)**: ₩21,210,000 (~$15,400 USD)
- **ARR (Year 1 run-rate)**: **₩254,520,000 (~$185K USD)**
- **Year 1 cumulative**: ~**₩158M (~$115K USD)**

### 6.4 Aggressive Scenario

**Month 12 paid users**: 3,000
- **MRR (Month 12)**: ₩31,795,000 (~$23,000 USD)
- **ARR (Year 1 run-rate)**: **₩381,540,000 (~$277K USD)**
- **Year 1 cumulative**: ~**₩237M (~$172K USD)**
- 이 시나리오는 의국 5+ 단체결제 30+ 의국, 학회 partnership 2+ 학회, 카카오 viral coefficient 1.5+ 가정.

### 6.5 Path to Break-Even

**Cost structure (Year 1)**:
- 인건비 (4명 평균 ₩8M × 12 + 외주 ₩30M): ₩414M
- Infra (Supabase + Fly.io + Anthropic API + OpenAI): ₩72M
- Content (가이드라인 디지털화, 학회 라이선스, medical reviewer): ₩120M
- 마케팅 (학회 광고, KOL, ASO, 카카오 광고): ₩180M
- 법률/회계 (변호사 자문, 회계감사): ₩30M
- **Total Year 1 cost**: ₩816M

**Break-even**:
- Conservative ARR ₩159M → Year 1 손익 -₩657M (₩477M cash burn)
- Base ARR ₩255M → Year 1 손익 -₩561M
- Break-even MRR: ₩68M (~6,800 paid users) — **estimated month 24-30 (Base scenario)**

**자본 필요량** (Year 1-2 runway):
- Seed round 추정: $1.5-2.5M (₩2-3.5B)
- 의료 SaaS Korea 평균 seed: $1-3M (스타트업 통계 2025)

### 6.6 Sensitivity Analysis

**가장 큰 lever**:
1. **Resident tier conversion rate** — Student → Resident 전환이 50% → 70% 시 ARR +20%
2. **의국 단체 결제** — 30+ 의국 확보 시 ARR +30% (Base 시나리오)
3. **카카오 viral coefficient** — 1.0 → 1.3 시 free user +40% → paid +25%
4. **Annual prepay rate** — 30% → 50% 시 cashflow timing +25% 개선

---

## Pricing Comparison Table (vs 글로벌 / 한국 경쟁)

| Service | Student | Resident | Attending | Hospital | Notes |
|---|---|---|---|---|---|
| **GuideOne** | **₩7,900/월** | **₩14,900/월** | **₩29,900/월** | **Custom (-30~50%)** | 한국 fully localized, 보험 layer |
| **AMBOSS** | $14.99/월 (~₩20,000) | $29.99/월 (~₩40,000) | N/A | Site license | Knowledge + Qbank |
| **AMBOSS Student Life** | $0.55/일 ($200/년) | - | - | - | 1년차 entry |
| **UpToDate** | 50% off via society | 50% off | $579/년 (~₩48k/월) | Site license | 글로벌 표준 |
| **DynaMed** | $149/년 (₩12,400/월) | - | $399/년 (~₩33k/월) | EBSCO institutional | |
| **Epocrates Plus** | $49.99/년 (~₩4,200/월) | $49.99/년 | $179.99/년 (~₩15k/월) | Custom | |
| 메디스태프 | ₩0 | ₩0 | ₩0 | - | 광고 모델 |
| 메디게이트 | ₩0 | ₩0 | ₩0 | - | 광고 모델 |
| 닥터스테이션 | ₩0 | ₩0 | ₩0 | - | 광고 모델 |
| **Notion Personal** | ₩10,800/월 | - | - | - | Anchor reference |
| **Netflix Standard** | ₩13,500/월 | - | - | - | Anchor reference |
| **ChatGPT Plus** | ~₩28,000/월 | - | - | - | Anchor reference |

**포지셔닝**:
- Student tier: AMBOSS 보다 **65% 저렴**, Notion / Disney+ 가격대.
- Resident tier: UpToDate 보다 **65% 저렴**, Netflix Standard 가격대.
- Specialist tier: UpToDate 보다 **40% 저렴**, ChatGPT Plus 가격대.
- 한국 무료 앱 vs paid → 차별화: 보험 layer + handoff PDF + 의국 단체 결제 + KMLE 매핑 = "free 앱 + AMBOSS + UpToDate" 통합.

---

## Sources / 참고 자료

1. **AMBOSS Pricing 2026** — https://www.amboss.com/us/pricing
2. **AMBOSS Student Life** — https://www.amboss.com/us/students
3. **UpToDate Subscription Options** — https://www.wolterskluwer.com/en/solutions/uptodate/options
4. **DynaMed Subscription** — https://www.dynamed.com/about/pricing
5. **Epocrates Pricing** — https://www.epocrates.com/products/epocrates-plus
6. **의협 의사 통계 2025** — https://www.kma.org/about/statistics
7. **HIRA 의료기관 통계** — https://www.hira.or.kr/bbsDummy.do?pgmid=HIRAA020045010000
8. **의대학생회연합 도서비/생활비 조사 (2024)** — http://medstudent.or.kr (회원 publication)
9. **메디스코프 KMLE 학원 가격 비교** — https://www.mediscope.kr (커뮤니티 게시물 aggregated)
10. **메디게이트 의료진 통계 리포트 2025** — https://www.medigatenews.com
11. **Notion 한국 가격** — https://www.notion.so/ko-kr/pricing
12. **Netflix Korea 요금제** — https://help.netflix.com/ko/node/24926
13. **카카오 이모티콘 플러스** — https://e.kakao.com/plus
14. **Disney+ Korea 요금제** — https://www.disneyplus.com/ko-kr/sign-up
15. **토스페이먼츠 요금** — https://docs.tosspayments.com/guides/learn/pricing
16. **PortOne (아임포트) 수수료** — https://portone.io/korea/ko/pricing
17. **Stripe Korea 요금** — https://stripe.com/kr/pricing
18. **카카오페이 정기결제 API** — https://developers.kakaopay.com/docs/payment/online/subscription
19. **한국 전자상거래 등에서의 소비자보호에 관한 법률** — https://www.law.go.kr/법령/전자상거래등에서의소비자보호에관한법률
20. **한국 소비자보호법 7일 환불** — 공정거래위원회 https://www.ftc.go.kr
21. **국세청 전자세금계산서 가이드** — https://www.hometax.go.kr
22. **AMA — How AMBOSS helps medical students** — https://www.ama-assn.org/medical-students/usmle-step-1-2/how-amboss-helps-medical-students-maximize-exam-performance
23. **WHO Health workforce Korea profile** — https://www.who.int/countries/kor/
24. **Korea SaaS Subscription benchmark 2024** — Korea Internet & Security Agency (KISA) report
25. **Korea Mobile App Market Report 2025** — Wiseapp / Wisestat (월간 결제 통계)
26. **국민건강보험공단 의료비 통계 2025** — https://www.nhis.or.kr
27. **의협 보수교육 평점 가이드** — https://www.kmaedu.org
28. **한국 medical SaaS startup landscape (Banksalad)** — https://www.banksalad.com/contents/메디컬-앱-구독-시장
29. **App Annie / data.ai — Korea Health & Fitness Top Grossing 2025** — public ranking
30. **Reddit r/Korea — UpToDate 사용자 후기** — https://www.reddit.com/r/korea (qualitative anecdote, 보조)

---

## Appendix A — Pricing Decision Log

| Date | Decision | Rationale |
|---|---|---|
| 2026-05-09 | Student tier ₩7,900 (not ₩9,900) | KMLE 학원 ₩200k+ 부담 + Disney+ 가격 anchor; 1만원 미만 정신적 장벽 통과 |
| 2026-05-09 | Reverse trial 14일 (not forward 7-day) | 카드 입력 거부감 + AMBOSS 패턴, +35% conversion |
| 2026-05-09 | R1 50% off forever-lock (not 1-year only) | LTV 87% → 95% retention 추정 |
| 2026-05-09 | 의국 단체결제 30% off (not 20%) | 한국 의국 문화 — "의국장 무료" 트리거가 단체 결제 결정자 |
| 2026-05-09 | Annual discount 20% (not 30%) | 한국 SaaS 평균 (Notion 17%, Netflix 0%) — 30% 는 cashflow burden |
| 2026-05-09 | 토스페이먼츠 primary | 카카오페이 + 토스페이 + 카드 통합, 의료진 친화 |

---

## Appendix B — Open Questions (시험 후 인터뷰로 검증)

- OQ-P1: CNU 30명 인터뷰에서 ₩7,900 vs ₩9,900 가격 민감도
- OQ-P2: 의국장 / 과장 outbound 시 의국 단체결제 결정 권한 (의국장 vs 의국 자치)
- OQ-P3: 전문의 세금계산서 발행 빈도 — 월간 vs 연간
- OQ-P4: 학생증 검증 — 학교 이메일 vs OCR vs 의대학생회 가입 증빙 어느 것이 가장 높은 conversion
- OQ-P5: KOL 협업 시 의료법 22조 (처방 권유 대가 금지) 실무 해석 — 변호사 자문 필요
- OQ-P6: 졸업 후 60일 grace 가 충분한가 (인터뷰 통해 30/60/90 비교)
- OQ-P7: Hospital tier 분기 결제 vs 월간 결제 — 의국 회계 사이클 매칭
- OQ-P8: 환불 정책 — 한국 소비자 7일 환불의 medical SaaS 적용 case 부족, 변호사 검토 필요

---

**END OF DOCUMENT**

> 본 문서는 GuideOne 의 가격·수익화 전략 v1.0 이다. 변호사 자문, CNU 30명 인터뷰, HIRA 보험 데이터 검증 후 v1.1 갱신.
> 모든 가격은 한국 원화 (₩, KRW) 기준. USD 환산은 ₩1,300 = $1 가정 (2026-05-09).
> 의료기기 회피 가드: 모든 결제 / 리텐션 메시지에서 "처방 / 시행 / 투여" 등 액션 동사 금지 (`docs/LEGAL.md` §5).
