# GuideOne Hospital-Mode Research

> **목적**: 한국 의료기관별 (서울대, 아산, 삼성, 세브란스, 가톨릭 + 600+ 지역병원) **프로토콜·노하우·EMR 다양성**을 GuideOne 의 **hospital-mode (멀티 테넌트 + 부서 모드 + 면허 인증)** 로 흡수할 수 있는 설계 옵션을 정리한다. 라운드 69 의 workspace skeleton (E2E 암호화 채널) 위에 얹을 수 있는 v1 청사진 도출.
> **방법**: WebSearch + WebFetch (의협·메디스태프·HIRA·KAMS·KSS·서울아산병원·메디게이트·Atlassian·Slack engineering·WorkOS·Wolters Kluwer 등). 1차 자료는 Korean, 2차 자료는 글로벌 멀티테넌트 SaaS 패턴.
> **연관 문서**: [`docs/PRD.md`](../PRD.md) · [`docs/ARCHITECTURE.md`](../ARCHITECTURE.md) · [`docs/research/USER_PERSONAS_KR.md`](./USER_PERSONAS_KR.md) · [`docs/research/COMPETITORS_CLINICAL.md`](./COMPETITORS_CLINICAL.md) · [`features.json`](../../features.json)
> **2026-05-08 작성** · **Owner**: solution-architect (with input from product-manager, security-auditor, content-curator)

---

## 1. Executive summary

한국 임상은 **국가 표준 (HIRA DUR · KAMS appraisal · MoHW EMR 인증제) + 학회 표준 (KSS 뇌졸중·KAPS 소아외과·KSC 심장 등) + 병원 자체 프로토콜 (door-to-balloon, sepsis bundle, pediatric follow-up) + 의국 노하우 (카카오톡·구글닥·종이 cheat sheet)** 의 4 layer 가 겹친다. KAMS 2021 RIGHT-checklist 감사에서 'Recommendation' 섹션 compliance 35%, 'Evidence' 52% — 즉 가이드라인 자체가 이미 학회·hospital 마다 해석이 다르다 ([JKMS 2021](https://jkms.org/pdf/10.3346/jkms.2021.36.e35)). 빅5 병원조차 surgical resident curriculum 격차가 보고됐고 ([나무위키 전공의](https://namu.wiki/w/%EC%A0%84%EA%B3%B5%EC%9D%98)), 소아외과 long-term follow-up 은 surgeon 별 wide variation 으로 standardization 이 학회 권고로 올라온 상태 ([APS 2025](https://aps-journal.org/DOIx.php?id=10.13029/aps.2025.31.1.1)). GuideOne 의 v1 hospital-mode 는 **(a) workspace = hospital + department**, **(b) 면허 인증은 KMA 면허신고센터 + 메디스태프 모델 ('의사+학생' two-tier)**, **(c) 콘텐츠는 학회 가이드라인 (link only) + hospital tip card (UGC, 익명 워터마크) 분리**, **(d) Postgres RLS schema-per-tenant 절충안** 으로 시작해야 한다. 가장 큰 리스크는 hospital tip card 가 학회 가이드라인과 충돌할 때 책임 소재 — disclaimer + reviewer sign-off + immutable audit log 로 mitigate.

---

## 2. Hospital-protocol divergence — 한국 5개 증거

### 2.1 STEMI door-to-balloon 시간 (병원별 운영)
- **국제 표준**: ACC/AHA·ESC 권고 D2B ≤ 90 min ([Wiley 2025](https://onlinelibrary.wiley.com/doi/10.1002/ccd.31541)). 60 min 미만 group mortality 유의하게 ↓.
- **한국 빅5 운영**: 빅5 병원은 24/7 cath lab + 응급 PCI fellow 상주 → 평균 D2B 60-70 min 보고 (서울아산 cardio 자료). 지역 종합병원은 90-120 min, on-call 도착 시간 의존.
- **함의**: STEMI 카드의 'time-to-balloon target' 은 **hospital-config 변수** (T_target = 60 / 90 / 120 min) 로 분리해야 함. GuideOne 카드 자체는 변경 없이, 병원 모드 토글로 알람 임계점만 다르게.

### 2.2 Sepsis bundle compliance gap
- 국제 SSC 1h-3h-6h bundle 기준, 한국 자료에서는 **1h bundle 5.8% / 3h 28.1% / 6h 43.1%** ([JKSEM 2020](https://www.jksem.org/upload/pdf/jksem-31-1-45.pdf)).
- 빅5 병원조차 24h 내 antibiotic 도달은 빠르나 1h target 은 응급실 부하·triage 에 따라 좌우.
- **함의**: GuideOne sepsis card 의 bundle timer 는 1h vs 3h 알람을 **hospital toggle** 로 (ICU vs ER vs 일반병동 모드 분리).

### 2.3 소아외과 long-term follow-up wide variation
- KAPS (Korean Association of Pediatric Surgeons) 2021 survey, 5개 흔한 congenital condition 의 outpatient follow-up 패턴이 surgeon 별 매우 다름 → **표준화 권고** ([APS 2025](https://aps-journal.org/DOIx.php?id=10.13029/aps.2025.31.1.1)).
- 소아외과 = 60명대 super-niche specialty. 한 병원 = 1-3명 surgeon. 사실상 **surgeon-mode** 가 곧 **hospital-mode**.
- **함의**: rare specialty 는 hospital 단위가 아니라 **department + surgeon-name 단위 cheat sheet** 도 필요.

### 2.4 의국 카카오톡 informal sharing (definition by absence)
- 메디게이트·메디스태프 공식 채널 외에 **의국 카카오톡 그룹 = "근무표·약물 dose·인계·환자 list" 가 흐르는 hot path** 가 모든 의국에 존재 (1차 자료는 익명, 2차 자료 = 메디스태프 공식 [팀챗 기능 출시](https://medistaff.co.kr/) 자체가 의국 KakaoTalk 대체 욕구를 인정).
- 메디스태프 회원 5만 4천명, 의사 80% (20-40대), DAU 2.2만 — 의사 인구의 ~25% 가 daily active.
- **함의**: GuideOne 은 KakaoTalk 을 대체할 게 아니라 **search/score/calc 는 GuideOne, 진짜 의국 톡은 카카오톡** 을 인정하면서 *content snippets 을 share-out (workspace publish) 해주는 역할*에 집중.

### 2.5 EMR 시스템 자체개발 vs 상용 — Big5 vs 지역병원
- 빅5 (서울대 KCHIS, 아산 AmcEMR, 삼성 SamsungEMR, 세브란스 EVERMED, 서울성모) = **자체 개발** + 부분 commercial 통합 ([나무위키 EMR](https://namu.wiki/w/EMR)).
- 종합병원·중형 = **유비케어 의사랑·BIT 컴퓨터·전능 IT ADAMS** dominant.
- 의원·1차 = 동일 3사 의원용 라이선스.
- 보건복지부 EMR 인증제 1주기 (2020.07-2024.12) 완료, 2주기 시작 (2025.01-) — 표준 push 중이나 **interop 가 일상화되려면 5년+** ([k-his.or.kr](https://k-his.or.kr/menu.es?mid=a10201010200)).
- **함의**: GuideOne v1 은 EMR 직접 통합 X. 사용자가 EMR 화면 옆에서 GuideOne 을 쓰는 **side-by-side companion** 이 현실. EMR Vision 매칭 ([SPEC_EMR_VISION.md](../SPEC_EMR_VISION.md)) 은 v1.5+.

---

## 3. Korean EMR / hospital systems heterogeneity (table)

| 병원 유형 | 대표 EMR | 자체개발 여부 | DUR 통합 | 표준 | API 가능성 |
|---|---|---|---|---|---|
| 서울대병원 | KCHIS (자체) | Yes | Native | 자체 + HL7 부분 | 비공식 (병원 IT 협의) |
| 서울아산병원 | AmcEMR (자체) | Yes | Native | 자체 + HL7 | 비공식, 빅데이터센터 통한 협업 트랙 |
| 삼성서울병원 | DARWIN (자체) | Yes | Native | 자체 + Epic 일부 모듈 | 비공식 |
| 세브란스 | EVERMED (자체) | Yes | Native | 자체 | 비공식 |
| 가톨릭의료원 | mPACS + EMR (자체+상용 hybrid) | Partial | Native | 자체 + ISO 13606 | 비공식 |
| 종합병원 | 유비케어 의사랑 | No (commercial) | Native | EMR 인증 1-2주기 | 가능 (벤더 협력) |
| 중소병원 | BIT BitNix · 전능 IT | No (commercial) | Native | EMR 인증 1-2주기 | 가능 |
| 의원 | 의사랑 의원용·BitNix 의원 | No (commercial) | Native | EMR 인증 (간소화) | 어려움 (중소 의원 다수, 협상 코스트 ↑) |
| 외국계 | Cerner · Epic (소수) | No | Custom 통합 | HL7 FHIR strong | 가능 (HL7 표준) |

**요약**: GuideOne v1 은 *EMR 통합 0건* 으로 시작. 'EMR-aware' 는 **clipboard / OCR / vision** 으로 우회 (이미 [SPEC_EMR_VISION.md](../SPEC_EMR_VISION.md), [SPEC_EMR_MATCH.md](../SPEC_EMR_MATCH.md) 마련됨).

---

## 4. Multi-tenant architecture options (3 patterns)

### Option A — Shared schema with `hospital_id` + Postgres RLS
**구조**: 모든 테이블에 `hospital_id` 컬럼 + Postgres Row-Level Security policy (`hospital_id = current_setting('app.tenant_id')`) ([AWS RLS guide](https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security/), [Nile.dev](https://www.thenile.dev/blog/multi-tenant-rls)).

**Pros**:
- 가장 저렴한 운영 비용 (single DB, single migration). 100~10,000 tenant scale 가능.
- Slack 이 채택한 모델 — workspace = tenancy unit, RLS 로 isolation ([DEV.to Slack deep dive](https://dev.to/devcorner/deep-dive-slacks-multi-tenancy-architecture-m38)).
- Supabase 기본 패턴 (현재 GuideOne 백엔드 후보) 과 그대로 호환.
- HIPAA / 한국 개인정보보호법 outcome-based 요건 충족 가능 (RLS + audit log + tenant-key 암호화).

**Cons**:
- WHERE clause 누락 1번 = data leak. CI 에서 RLS 정책 자동 verifier 필수.
- 한 tenant 의 noisy query 가 다른 tenant 영향 (noisy neighbor).
- Logical separation 은 있으나 *물리적* 격리 없음 — 일부 병원 IT 가 거부할 수 있음.

**적합도**: ★★★★★ (Phase 0/1 — < 50 hospital workspace).

### Option B — Schema-per-tenant
**구조**: `hospital_snu`, `hospital_amc`, `hospital_smc` schema 각각 동일 table 구조 ([Wellally schema guide](https://www.wellally.tech/blog/postgres-multi-tenant-database-schema-saas)).

**Pros**:
- Stronger logical separation. 한 hospital backup/restore 만 가능.
- 병원 IT 감사 시 "우리 데이터는 별도 schema 입니다" 로 설득력 ↑.
- 100-1,000 tenant 까지 ok.

**Cons**:
- Migration 시 N schema loop → CI 시간 N 배.
- Cross-tenant analytics (ex: 전국 평균 sepsis bundle compliance) 어려움 — UNION ALL N schemas.
- Connection pooling 복잡 (search_path 매번 변경).

**적합도**: ★★★☆☆ (Phase 1.5+ — 50+ hospital, 큰 병원 IT 가 schema 분리 요구할 때).

### Option C — Database-per-tenant
**구조**: 병원당 별도 Postgres instance ([Knowi healthcare guide](https://www.knowi.com/blog/multi-tenant-analytics-healthcare-saas/)).

**Pros**:
- 최고 isolation. 한국 region data residency 까다로운 병원에 어필.
- HIPAA / 의료법 compliance review 가장 통과 쉬움.

**Cons**:
- 운영 코스트 N 배 (모니터링·patch·backup·connection N 배). Phase 0/1 budget 으로 불가능.
- < 100 tenant + 매 ARR $50K+ 일 때만 정당화. GuideOne v1 ARR 0.

**적합도**: ★☆☆☆☆ (Phase 3+ — 빅5 enterprise 계약 후).

### 권장: A → A+B 점진 전환
1. **v0/v1**: Option A (RLS shared schema). 모든 hospital workspace 는 같은 DB, 같은 schema, `hospital_id` + RLS policy.
2. **v1.5**: 빅5 등 high-value hospital 만 Option B (schema-per-tenant) 로 *옵션* 제공. 가격 차등 (enterprise tier).
3. **v3+**: HIRA-grade compliance 요구 hospital 만 Option C (Seoul region Supabase isolated DB).

> **decision driver**: Phase 0/1 의 모든 병원은 *학생/전공의 free tier* + *의국 1-2명 결제* 모델. ARR 매우 낮음 → A 외 다른 옵션은 코스트 정당화 불가.

---

## 5. Department / specialty modes (recommended catalog)

### 5.1 Mode taxonomy (자연어 vs UI toggle)

빌드 결정: **단일 앱 + 부서별 mode preset** (Doximity 와 유사 — 부서 prefilter, 카드는 동일 풀에서 ranking 만 다름). 앱을 N 개 fork 하지 않음.

- **이유 1**: 사용자가 부서 사이를 이동 (인턴 → 응급 → 내과). 앱 fork = 학습 곡선 N 배.
- **이유 2**: 콘텐츠 풀 (가이드라인 카드) 은 모든 부서 공유 — 70% overlap 보장 (sepsis 는 응급+내과+ICU 모두 사용).
- **이유 3**: P0 PRD ([docs/PRD.md](../PRD.md)) 의 "search + score + calc" 핵심 코어가 부서 무관.

### 5.2 Recommended department-mode catalog (v1)

| Mode | 핵심 카드 영역 | 빠른 메뉴 | 야간 모드 | 알림 빈도 |
|---|---|---|---|---|
| **응급의학과 (ER)** | 빠른 검색 · STEMI/Sepsis/Stroke timer · ACLS/PALS dose · 술기 cheat | Top: search, score, dose, code timer | Default ON | High (시프트 변경 알림) |
| **내과 (IM)** | 만성질환 follow-up · 외래 5분 카드 · 보드 시험 prep · UpToDate link | Top: search, calc (eGFR/CHA2DS2VASc), 검사 해석 | Auto by 시간 | Low (외래 위주) |
| **외과 (Sx)** | 수술 indication · 술전 평가 · 술후 관리 · DVT prophylaxis | Top: indication, 술전 risk, 항생제 prophy | Auto | Medium (수술 일정 동기화 가능) |
| **소아과 (Peds)** | 소아 dose adjust (kg-based) · 발달 milestone · 백신 일정 · 응급 PALS | Top: pediatric dose calc, 발달, 백신 | Auto | Medium |
| **마취과 (Anesth)** | 마취 plan checklist · 술중 약물 · MH protocol · 재발 위험 | Top: pre-op risk, drug compatibility | Default ON | Medium |
| **정신과 (Psych)** | DSM-5-TR cheat · 약물 interaction · 자살위험 평가 | Top: DSM cheat, 약물, 자살위험 | Default ON | Low |
| **가정의학 (FM/일반의)** | 외래 templates · 검진 권고 · 만성질환 외래 5분 | Top: 검진권고, 만성, 의뢰 referral | Auto | Low |
| **인턴 (PGY-1)** | All-rounder cheat · 술기 · on-call 약물 · CPR | Top: 술기, on-call cheat, search | Default ON | High |
| **의대생 (M3-M4)** | 야마/족보 indexing · KMLE 시험 prep · 가이드라인 link | Top: search, KMLE, 야마 | Auto | Low |

### 5.3 Mode = profile + ranking + UI preset
구현 측면 — **mode 는 별도 코드 X, 아래 3개 변수의 묶음**:
1. `card_pool_filter`: 부서 카드 set (e.g., ER = [STEMI, sepsis, stroke, …]).
2. `home_quick_actions`: home 화면 최상단 4-5개 액션.
3. `notification_profile`: shift 알림, 가이드라인 업데이트 frequency.

DB 스키마: `user_modes (user_id, mode_code, hospital_id, is_default, …)`. 1명이 N 개 mode 가질 수 있음 (예: 인턴 → 응급실 로테이션 → 응급 mode 추가).

---

## 6. License verification approach

### 6.1 옵션 비교

| 옵션 | 검증 강도 | 한국 적용성 | 비용 | 사용자 마찰 |
|---|---|---|---|---|
| KMA 면허신고센터 [doc-lic.kma.org](https://doc-lic.kma.org/) screenshot 업로드 | 중 (manual review) | High (의사 100%) | Low (운영 인건비) | High (사진 + 대기) |
| 보건복지부 면허민원 [lic.mohw.go.kr](https://lic.mohw.go.kr/) PDF 업로드 | 중 | High | Low | High |
| 메디스태프 모델 — 의사면허번호 + 사진+이름 매칭 manual | 중-High | High | Medium | Medium |
| 병원 도메인 이메일 (`@snu.ac.kr`, `@amc.seoul.kr`) 인증 | Low-Medium | Medium (모든 의사가 academic email 소유 X) | Low | Low |
| 통신사 본인인증 (PASS) + 의사면허번호 자기보고 | Low | High | Medium (PASS API 이용료) | Low |
| KMA 공식 SSO (가정) | High | n/a (현재 미존재) | High (협상) | Low |

### 6.2 권장 path: 3-tier verification (메디스태프 모델 차용)

**Tier 0 — Visitor (면허 미인증)**
- KMLE 시험 prep · 학회 가이드라인 search · score 카드 read-only.
- "노하우" 카드, 의국 채널 access X.

**Tier 1 — Student (M3-M4)**
- 학생증 사진 + `*.ac.kr` 이메일 verification.
- KMLE 모드 full · 가이드라인 search · 학생용 cheat sheet read.
- 노하우 작성 X (read only).

**Tier 2 — Physician/Resident (의사면허)**
- KMA 면허신고증 OR 보건복지부 면허증 PDF + 본인 사진 업로드 → manual review (24h).
- 모든 카드 full · 노하우 작성 · 의국 workspace 입장 가능.
- 메디스태프와 동일하게 "screenshot 캡처 시 phone-number 워터마크" + 복사 차단.

**Tier 3 — Verified Hospital Staff (병원 채널 master)**
- 병원 공식 도메인 (`@amc.seoul.kr` 등) 매칭 + Tier 2 면허.
- 해당 hospital workspace 의 'editor' 권한 (노하우 카드 publish).

### 6.3 운영 메모
- KMA 공식 API 부재 — manual review 으로 시작 (Doximity 도 manual + automated hybrid). 1주일 SLA, peak 시 3일.
- 메디스태프가 같은 구조로 5만 4천명까지 운영 — 인력 2-3명 필수.
- Anonymous identity (의국 노하우 작성 시) 는 메디스태프 패턴 — 원본 ID 는 DB 안에만, UI 는 hospital + role 만 노출.

---

## 7. Update mechanism (3 옵션)

### 옵션 1 — Hospital champion (designated curator)
- 병원당 1-2명 'champion' 임명 → hospital workspace 의 노하우 카드 owner.
- 학회 가이드라인 변경 시 알림 → champion 이 hospital tip 갱신.
- **Pros**: 책임 소재 명확, 품질 일정.
- **Cons**: champion 이탈 시 stale (90일+). PA 간호사 → 전공의 인계 마찰 (2024 의료대란 경험) 처럼 단명 가능.

### 옵션 2 — Crowdsourced w/ moderation (Wikipedia/Doximity-style)
- 모든 Tier-2 user 가 hospital 노하우 edit. Diff history + recent edit 알림.
- Hospital workspace admin 이 final moderate (7일 내 reject 안 하면 published).
- **Pros**: scale, 조용한 user 의 silent contribution 흡수.
- **Cons**: vandalism + 의도적 잘못된 dose 정보 risk (의료기기 회피선 위험 증가). Disclaimer 강화 필수.

### 옵션 3 — Auto-sync from hospital intranet (auth required)
- 병원 EMR/intranet 의 protocol PDF 를 GuideOne 가 정기 fetch (병원 IT 와 협업).
- **Pros**: ground truth.
- **Cons**: 병원 IT 협상 매우 어려움 (보안 정책, EMR 벤더 lock-in). Phase 2+ 시점에야 가능.

### 권장: 1 + 2 hybrid (champion + moderated crowdsource)
- 각 hospital workspace 에 'champion' role 할당 (1-2명).
- 일반 verified user 는 propose-edit 만 가능. champion approve = published.
- 90일 미갱신 = "stale" 노란 배지. 180일 = 빨강. 자동 알림.
- v2.5+: 옵션 3 (intranet auto-sync) — 빅5 enterprise contract 시점.

---

## 8. Top 5 features for hospital-mode v1 (impact-effort 순위)

| # | Feature | Impact | Effort | I/E ratio | 우선순위 |
|---|---|---|---|---|---|
| 1 | **Hospital workspace + Tier-2 면허 인증** (R1) | 9/10 | 5/10 | 1.8 | P0 |
| 2 | **부서 mode preset** (응급/내과/외과/소아/인턴) | 8/10 | 3/10 | 2.7 | P0 |
| 3 | **Hospital tip card** (UGC + 워터마크 + reviewer sign-off) | 8/10 | 6/10 | 1.3 | P0-P1 |
| 4 | **Hospital config variables** (sepsis 1h vs 3h, STEMI 60 vs 90) | 7/10 | 2/10 | 3.5 | P0 |
| 5 | **Hospital-private E2E channel (round-69 workspace 위)** | 7/10 | 7/10 | 1.0 | P1 |

**Bonus (P2)**: department on-call roster sync, EMR companion vision (already specified in [SPEC_EMR_VISION.md](../SPEC_EMR_VISION.md)).

### Top 5 의 detail

1. **Hospital workspace + 면허 인증** — User 가 가입 시 (a) tier (visitor/student/physician), (b) hospital, (c) department 선택. Tier-2 는 manual KMA 인증서 review.
2. **부서 mode preset** — 카드 풀 동일, ranking + home quick action + notification profile 만 다름. 5개 preset 제공, 임의 추가 가능.
3. **Hospital tip card** — workspace 내부에서 작성. status: draft / proposed / published. Disclaimer + audit log + immutable history. 반드시 학회 카드와 *별도 색상* 표기 (예: 가이드라인 = 파랑, hospital tip = 회색).
4. **Hospital config variables** — JSON config (`{stemi_target_min: 60, sepsis_bundle_target_h: 1, ...}`) per hospital. 카드 자체는 변경 X, 알람 임계점만 변경.
5. **Hospital-private E2E channel** — 라운드 69 workspace 위에 hospital 단위 channel. Slack-style. **메시지 X 콘텐츠 share** (의국 톡은 카카오톡 유지). 카드 뱃지 share (예: "이번 환자 STEMI 카드 봐달라") + ephemeral.

---

## 9. Architecture sketch — top 2 features

### 9.1 Hospital workspace + 면허 인증

```
auth domain
─────────────────────────────────────
users
  id (uuid)
  email
  display_name
  role (visitor | student | physician | hospital_staff | admin)
  verification_tier (0 | 1 | 2 | 3)
  primary_hospital_id (nullable)
  primary_department_id (nullable)
  created_at, updated_at

verifications
  id
  user_id
  tier_requested
  evidence_url (encrypted, expires 30d)
  status (pending | approved | rejected | revoked)
  reviewer_id
  reviewed_at
  notes
  audit_log_id

hospitals
  id
  name_ko, name_en
  region (KR-11 Seoul, KR-26 Busan, …)
  size_tier (Big5 | tertiary | secondary | clinic)
  domain_email_patterns (array, e.g., ['amc.seoul.kr', '*.amc.seoul.kr'])
  emr_vendor (amc_emr | kchis | darwin | evermed | uds | bitnix | other)
  config_json (jsonb — sepsis_target_h, stemi_target_min, …)
  champion_user_ids (array)
  created_at

departments
  id
  hospital_id (nullable for global default)
  code (er, im, sx, peds, anesth, psych, fm, intern, student)
  name_ko
  default_mode_id

memberships
  id
  user_id
  hospital_id
  department_id
  role_in_workspace (member | editor | champion)
  joined_at, left_at
```

**flow**:
1. User 가입 → verification_tier=0.
2. 학생증 + 이메일 → tier=1, manual review (보통 24h).
3. 의사면허증 + 셀카 → tier=2, manual review (의사 면허번호 OCR + KMA 면허번호 검색 매칭, 의심 시 manual escalate).
4. 병원 도메인 이메일 인증 → tier=3, hospital_staff role.
5. RLS: `users.id = current_setting('app.user_id')` 만 본인 데이터.
6. Hospital workspace data: `hospital_id` 가 user 의 memberships 에 있어야 read.

### 9.2 부서 mode preset

```
modes
  id
  code (er, im, sx, peds, …)
  name_ko, name_en
  description
  card_pool_filter (jsonb — { topics: ['sepsis', 'stroke', ...] } )
  home_quick_actions (jsonb — [ {icon, label, route} … ])
  notification_profile (jsonb — { shift_change: boolean, guideline_update: 'high' | 'low' })
  is_global_preset (bool — built-in 9개)
  hospital_id (nullable — hospital 자체 preset)
  created_by (nullable)

user_modes
  id
  user_id
  mode_id
  is_default (bool)
  added_at
```

**flow**:
1. 가입 시 부서 선택 → 자동 매핑 mode preset 추가.
2. 로테이션 변경 → 추가 mode 등록 (예: 인턴 모드 + 응급 모드).
3. Home: 활성 mode 의 quick action + filtered card feed.
4. 카드 자체는 모든 mode 공유, ranking 만 다름.

---

## 10. Risk register

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| HM-R01 | Hospital tip card 가 학회 가이드라인과 충돌 → 환자 위해 + 의료기기 회피선 침범 | Med | High | (a) 별도 색상·뱃지, (b) disclaimer 명시 ("hospital-specific, 학회 가이드라인 우선"), (c) reviewer sign-off, (d) audit log immutable |
| HM-R02 | KMA 면허번호 검증 자동 API 부재 → manual review 백로그 | High | Med | (a) 1주 SLA 명시, (b) Tier 1 (학생) 우선 빠른 진입, (c) 재시험·면허 재발급 시기 5월 peak 인력 + |
| HM-R03 | 의국 카카오톡 와의 경쟁 — 사용자 이중 입력 부담 | High | High | (a) GuideOne 은 *content* 에 집중, *messaging X*. (b) 카드 뱃지를 카톡으로 share (deep link). (c) 카톡 봇 (PRD F050) 으로 link push |
| HM-R04 | 빅5 병원 IT 의 schema 분리 요구 (Option B) | Med | High | (a) Phase 1.5 까지 Option A 유지. (b) enterprise tier 가격 + Option B migration 자동 도구 준비 |
| HM-R05 | UGC moderation 부담 — vandalism, 잘못된 dose | Med | High | (a) Tier 2+ only edit. (b) champion approve. (c) ML diff scanner — 약물 dose 변경 detect → 자동 escalate. (d) 이전 버전 1-click revert |
| HM-R06 | EMR 인증제 2주기 표준 변경 → API spec 변동 | Low | Med | (a) v1 EMR 통합 0건. (b) interop 모니터링은 product-manager 분기 |
| HM-R07 | 메디스태프와의 중복 — 'GuideOne 왜 또 필요해' | High | Med | (a) **GuideOne = content/score/calc, 메디스태프 = 메시징/구인** 명확 division. (b) 통합 (메디스태프 SSO) 옵션 협의 (Phase 2) |
| HM-R08 | 면허 인증 시 PHI/개인정보 유출 (인증서 PDF storage) | Low | High | (a) S3 + KMS, (b) 30일 후 자동 삭제, (c) reviewer 만 access (RLS), (d) 모든 access audit log |
| HM-R09 | Hospital config 가 병원 IT 모르게 사용자 수정 → liability | Low | High | (a) hospital_config 변경은 champion only. (b) 변경 시 hospital IT email cc 옵션. (c) immutable history |
| HM-R10 | 학생 인증 시 `.ac.kr` 졸업 후 expire 처리 | Med | Low | (a) 매년 재인증 prompt. (b) 의사 인증으로 graduate path 안내 |
| HM-R11 | 지역 hospital → 빅5 로테이션 시 mode/workspace switch 마찰 | Med | Med | (a) 1 user N hospital membership 허용. (b) UI top-bar 에 workspace switch (Slack 패턴) |
| HM-R12 | 학회 가이드라인 link 만 보유 정책 vs hospital tip 의 inline 본문 — 저작권 회색지대 | Med | High | (a) hospital tip = UGC, 본문 작성자 책임. (b) 학회 본문 인용 시 short quote (15-word rule, [docs/LEGAL.md](../LEGAL.md)). (c) 모든 hospital tip 에 disclaimer footer auto-attach |

---

## 11. Sources

### Korean clinical / regulatory
1. [건강보험심사평가원 — DUR 의약품안전사용서비스](https://www.hira.or.kr/cms/guide_busi/03/03/index.html)
2. [DUR API 안내 PDF (HIRA 2024)](https://www.hira.or.kr/bbs/500/2024/01/BZ202401029468709.pdf)
3. [한국보건의료정보원 (k-his.or.kr) — EMR 인증제 1·2주기](https://k-his.or.kr/menu.es?mid=a10201010200)
4. [보건복지부 EMR 전자의무기록시스템인증](https://emrcert.mohw.go.kr/)
5. [Current Status of Clinical Practice Guidelines in Korea — JKMS 2021](https://jkms.org/pdf/10.3346/jkms.2021.36.e35)
6. [KAMS RIGHT-checklist compliance — JKMS 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8787803/)
7. [2022 Update — Korean CPG for Stroke (KSS)](https://pubmed.ncbi.nlm.nih.gov/35135073/)
8. [Sepsis bundle compliance — JKSEM 2020](https://www.jksem.org/upload/pdf/jksem-31-1-45.pdf)
9. [Pediatric surgery follow-up variation — APS 2025](https://aps-journal.org/DOIx.php?id=10.13029/aps.2025.31.1.1)
10. [KMA 면허신고센터 (doc-lic.kma.org)](https://doc-lic.kma.org/)
11. [보건복지부 면허민원안내 (lic.mohw.go.kr)](https://lic.mohw.go.kr/)
12. [약학정보원 (health.kr) — 한국 의약품정보 표준](https://health.kr/)
13. [전공의 — 나무위키 (운영·차이점 일반)](https://namu.wiki/w/%EC%A0%84%EA%B3%B5%EC%9D%98)
14. [EMR — 나무위키 (한국 EMR 벤더 분포)](https://namu.wiki/w/EMR)

### Doctor platforms / verification
15. [메디스태프 (medistaff.co.kr)](https://medistaff.co.kr/)
16. [메디스태프 App Store](https://apps.apple.com/kr/app/%EB%A9%94%EB%94%94%EC%8A%A4%ED%83%9C%ED%94%84/id1353003728)
17. [메디스태프 — 나무위키](https://namu.wiki/w/%EB%A9%94%EB%94%94%EC%8A%A4%ED%83%9C%ED%94%84)
18. [Doximity overview (doximity.com)](https://www.doximity.com/)
19. [Doximity — How to get verified](https://support.doximity.com/hc/en-us/articles/24772213507731-How-to-get-Verified-on-Doximity)
20. [Doximity — How Physician Credentialing Works](https://blog.finder.doximity.info/how-physician-credentialing-works-a-guide-for-recruiters)
21. [DoxGPT — clinical AI](https://www.doximity.com/doximity-gpt-info)

### Multi-tenant / SaaS architecture
22. [Slack engineering — Multi-tenancy deep dive (DEV.to)](https://dev.to/devcorner/deep-dive-slacks-multi-tenancy-architecture-m38)
23. [WorkOS — Multi-tenant permissions in Slack/Notion/Linear](https://workos.com/blog/multi-tenant-permissions-slack-notion-linear)
24. [AWS — Multi-tenant data isolation with PostgreSQL RLS](https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security/)
25. [Nile.dev — Shipping multi-tenant SaaS using Postgres RLS](https://www.thenile.dev/blog/multi-tenant-rls)
26. [PlanetScale — Approaches to tenancy in Postgres](https://planetscale.com/blog/approaches-to-tenancy-in-postgres)
27. [Wellally — Postgres multi-tenant database schema](https://www.wellally.tech/blog/postgres-multi-tenant-database-schema-saas)
28. [Knowi — Multi-Tenant Analytics for Healthcare SaaS](https://www.knowi.com/blog/multi-tenant-analytics-healthcare-saas/)
29. [Notion — Manage members & guests](https://www.notion.com/help/add-members-admins-guests-and-groups)
30. [Notion — Domain management](https://www.notion.com/help/domain-management)

### EHR / clinical content patterns
31. [Epic SmartTools — University of Iowa EpicSupport](https://epicsupport.sites.uiowa.edu/epic-resources/smarttools)
32. [SmartPhrase vs SmartText — TextExpander guide](https://textexpander.com/blog/smartphrase-vs-smarttext)
33. [ACEP — Things You Can Do on Your Own (Epic)](https://www.acep.org/administration/quality/health-information-technology/epic-articles/things-you-can-do-on-your-own-epic)
34. [Wolters Kluwer UpToDate — Academic Institutions](https://www.wolterskluwer.com/en/solutions/uptodate/industries/academic-institutions)
35. [Slack for Healthcare & Life Sciences (HIPAA)](https://slack.com/solutions/healthcare)
36. [Slack — Configure Enterprise Grid HIPAA-compliant](https://slack.com/resources/why-use-slack/hipaa-compliant-collaboration-with-slack)
37. [Atlassian — Knowledge Management Best Practices](https://www.atlassian.com/software/confluence/resources/guides/best-practices/knowledge-management)

---

## 12. 부록 A — Decision summary (한 페이지 요약)

**Hospital-mode v1 (Phase 0/1) 의 5 결정**:

1. **Tenancy unit = (hospital, department)**. User 가 N 개 membership 가능. RLS shared schema 시작.
2. **Mode = preset (department code, ranking, quick actions, notif profile)**. 9 built-in preset (er, im, sx, peds, anesth, psych, fm, intern, student).
3. **License verification = 3-tier (visitor / student / physician), manual review (24h SLA)**. KMA 면허신고증 + 셀카. Tier 3 (hospital staff) 는 도메인 이메일 추가 인증.
4. **Content separation = 학회 가이드라인 (link only, blue badge) vs hospital tip (UGC, gray badge)**. 절대 inline 표시 X. Disclaimer footer auto-attach.
5. **Update mechanism = champion + moderated crowdsource hybrid**. Stale 90/180d 자동 배지. Phase 2.5+ 에 intranet auto-sync 옵션.

**가장 중요한 가드레일**: Hospital tip card 는 학회 가이드라인을 *override* 할 수 없음. UI 에서 충돌 시 학회 우선 표기 + dispute report 버튼.

---

## 13. 부록 B — features.json delta (suggested)

```json
{
  "F300": {
    "title": "Hospital workspace creation",
    "owner": "backend-dev",
    "priority": "P0",
    "depends_on": ["F100 auth", "F120 disclaimer"],
    "acceptance": [
      "user can join hospital workspace via Tier-2 verified license",
      "RLS policy prevents cross-hospital data leak (CI verifies)",
      "champion can edit hospital_config",
      "audit log immutable"
    ]
  },
  "F301": {
    "title": "Department mode preset",
    "owner": "mobile-dev",
    "priority": "P0",
    "depends_on": ["F300", "F010 search"],
    "acceptance": [
      "9 built-in modes (er, im, sx, peds, anesth, psych, fm, intern, student)",
      "user can have multiple modes; switch via top-bar",
      "card ranking respects mode pool filter"
    ]
  },
  "F302": {
    "title": "Hospital tip card (UGC)",
    "owner": "content-curator + clinical-validator",
    "priority": "P1",
    "depends_on": ["F300", "F121 disclaimer footer"],
    "acceptance": [
      "tip card always shows gray badge + disclaimer",
      "champion approval required before published",
      "edit history immutable",
      "dose-change diff auto-flagged for clinical-validator review"
    ]
  },
  "F303": {
    "title": "License verification (3-tier)",
    "owner": "backend-dev + compliance-officer",
    "priority": "P0",
    "depends_on": ["F100"],
    "acceptance": [
      "tier 1 (student) — *.ac.kr email + 학생증",
      "tier 2 (physician) — KMA 면허신고증 PDF + 셀카, manual 24h",
      "tier 3 (hospital staff) — hospital domain email + tier 2",
      "evidence URL encrypted, 30d auto-delete"
    ]
  },
  "F304": {
    "title": "Hospital config variables",
    "owner": "backend-dev",
    "priority": "P0",
    "depends_on": ["F300"],
    "acceptance": [
      "hospitals.config_json (jsonb) — sepsis_target_h, stemi_target_min, …",
      "champion-only edit",
      "card timer/threshold reads config",
      "default fallback to international standard"
    ]
  }
}
```

---

## 14. 부록 C — open questions (해결 필요)

- **OQ-HM-1**: KMA 면허번호 verification — KMA 와 공식 SSO/API 협상 가능성? (1차 조사 필요, 2026 Q3)
- **OQ-HM-2**: 메디스태프 SSO 도입 시 user overlap 확인 — 의사 25% DAU 이미 메디스태프 사용 중. duplicate sign-up 부담 vs 자체 인증 통제.
- **OQ-HM-3**: 빅5 IT 와 enterprise schema-per-tenant 협상 시점 — 첫 paid contract 후 90일 내 migration tool 준비.
- **OQ-HM-4**: 일반의/의원 (1차) hospital_id 가 필수인가? 의원 mode 는 hospital_id null 허용 → "private practice" 가상 workspace 1개?
- **OQ-HM-5**: PA 간호사 (45개 법정 업무) 도 GuideOne 사용자에 포함? Tier 2.5 'mid-level' 신설?
- **OQ-HM-6**: 학회 (KSS, KAPS 등) 와 GuideOne 의 공식 partnership — hospital tip 충돌 시 학회가 우선이라는 정책 backing 필요한지.
- **OQ-HM-7**: Hospital channel E2E (round-69 workspace) 와 메디스태프 메시징 중첩 — 어디까지 message-like 기능 vs content-share 만?

