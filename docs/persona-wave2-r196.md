# R196 Persona Wave 2 — 잔존 54명 detail + underserved focus

> Generated 2026-05-21. Wave 2 = post-R195 (PR #74, 8 commits, 6 phases shipped). 모든 평가는 R195 6 phase feature가 simulated installed 상태 (Recently Changed 배지 / 50 Tier A seeded dates / OPD Quick-Card / expo-clipboard ICD-10 copy + fullscreen / Extended dose calc + 25 drug / 35 board prep × 7 specialty) 가정.
>
> R4 doc (`validation-r4-final.md`) → 194/248 = 78.2% beta-ready. 잔존 54명 detail + 학생 22 + 연구자 13 + NICU ~10 + multi-condition β10 ~12 focus.

---

## 요약

- **잔존 54명 분류 confirm**: 시즌성 진성 5 (마취 2 + 정신 3) / OOC 21 (연구자 6 + 학생 OPD 권한 2 + 마이너 분과 6 + ICU partial 4 + 마이너 friction 3) / Edge 22 (β14 안과 1 + β15 NICU 4 + β10 multi-guideline 12 + ENT/안과 R4 5) / β16+ emergent 6.
- **학생 모드 22명 detail**: 본과3 11 + 본과4 11. Phase B/B.5 partial 수혜 (OPD 카드 read-only + fullscreen 발표) but Phase D R3/R4 gate 차단. KMLE / PBL / 발표 dominant friction 잔존.
- **연구자 13명 detail**: PubMed alert / citation manager / IRB / EMR / 식약처 / 통계 / 약물경제 = 전부 임상 surface 외. R195 feature 0% 진성 수혜.
- **NICU candidates 10명 detail**: r1-peds-002, r2-peds-002, r3-peds-002, r4-peds-002, fel-pedscard-001, att-peds-005 + 인접 4명. Phase C neonate 4 calc partial but full dose registry (GA-corrected, 미숙아) 잔존.
- **Multi-condition β10 12명 detail**: 만성 동반질환 (DM+HTN+CKD+CAD) 외래 same-screen reference. OPD Quick-Card single-guideline = β10 fundamentally 미해결.
- **β17+ emergent (5)**: 본과 KMLE deck format mismatch / PBL international cross-ref / 발표 자료 export / NICU GA-corrected dose lookup / multi-condition compound flag.

---

## 학생 모드 (본과3 + 본과4 = 22)

> **dominant friction**: (a) Phase D R3/R4 segment guard → board prep entry 차단 (b) KMLE deck format (R195 SR card = 분과 board, KMLE 야마 와 다름) (c) OPD 권한 read-only (d) PBL 발표 자료 export 부재 (e) 휴학/재수생 retention 카드 부재.

### 본과3 — 11 personas

- **stu-001** (본3 회진 동행, "5초 안에 핵심 카드"):
  (a) Triggered: 선배 R1 이 환자 던질 때, 외래 동행 회진. (b) Now solved: OPD Quick-Card read-only 로 가이드 1-line + ICD-10 5초 lookup — partial 수혜. (c) Still missing: 학생 권한 entry 부재 + 야마 핵심 30개 추리기 + SOAP 노트 템플릿 X. (d) Risk: "환자 봐달라" 던질 때 학생이 카드 텍스트 본문 일부 인용해 선배에 보고 → 본문 0 byte 원칙 와 충돌 가능. (e) Fix: 학생용 read-only Quick-Card + 본문 인용 X 강제 + KMLE 야마 deck.

- **stu-002** (본4 KMLE prep "마이너 30개"):
  (a) Triggered: KMLE D-90 마이너 분과 rotation, 모의고사 4문제/일. (b) Now solved: 35 board prep 카드 중 마이너 일부 (소아/산부) FSRS deck 형식 활용 가능 — but R3/R4 gate 차단. (c) Still missing: KMLE 야마 deck 미구현 + 마이너 핵심 30 추리기 + OSCE 시뮬. (d) Risk: 보드 prep 카드를 KMLE prep 와 혼동 → "이 카드는 보드용입니다" disclaimer 부재 시 학습 misalignment. (e) Fix: KMLE deck Phase E + 카테고리 segment "학생/보드/임상" 분리 표기.

- **stu-003** (재수생 "1년 더 retention 절박"):
  (a) Triggered: 매일 KMLE 기출 1년치 반복, 야마 정리. (b) Now solved: FSRS engine 자체 reuse 가능 — but R3/R4 gate 차단. (c) Still missing: KMLE deck + 작년 본 카드 archived view (북마크 만 있음) + 동기 졸업 학습 동기 유지. (d) Risk: SR rating "다시" 과다 click → FSRS interval 미세화로 카드 burnout. (e) Fix: 학생 segment FSRS engine open + 졸업유예자 mode (slower interval).

- **stu-008** (본3 PBL 중심 "케이스별 핵심"):
  (a) Triggered: 주 2회 PBL 케이스 토론, 발표 자료 2시간. (b) Now solved: OPD Quick-Card read-only 가 PBL 케이스 lookup partial — 1-line summary + deep link. (c) Still missing: PBL 케이스 grouping (chief complaint cluster) + 한국 가이드 ↔ 국제 cross-reference + 발표 export. (d) Risk: 학생이 1-line summary 만 보고 발표 → 본문 미숙지로 토론 시 잘못 인용. (e) Fix: PBL preset 검색 mode + cross-reference 표 view + 발표 export 차단 disclaimer.

- **stu-010** (본3 지방 의대 "교수 자문 적음"):
  (a) Triggered: 지방 종합병원 실습, 기숙사 자습 + 온라인 강의. (b) Now solved: Recently Changed 배지로 가이드 변경 self-track 가능 — partial 수혜 (지방 정보 격차 일부 해소). (c) Still missing: 커뮤니티 (지방 의대 정보) + 교수 자문 대체 채널. (d) Risk: 지방 종병 가이드 = 상급종합 와 차이 — Quick-Card 가 학생에 over-confidence. (e) Fix: 병원 tier별 disclaimer + 커뮤니티 채널.

### 본과4 — 11 personas

- **stu-004** (본3 외국교 "한글 ↔ 영어"):
  (a) Triggered: 영어 가이드 + 한글 비교, USMLE Step 1 병행. (b) Now solved: Recently Changed 배지 (영문 toggle 시) partial — but 본 한글 가이드 영문 부재. (c) Still missing: 이중언어 노트 템플릿 + 한↔영 분과 약어 mapping. (d) Risk: 학생이 영문 본문 인용 → 본문 0 byte 와 충돌. (e) Fix: 한↔영 약어 mapping reference + EN i18n 학생 layer.

- **stu-005** (KMLE 재수 1년차 "분과별 약점 진단"):
  (a) Triggered: KMLE 기출 1일 4시간, 야마 retention. (b) Now solved: FSRS engine 분과별 카드 stats — R3/R4 gate 차단으로 학생 미접근. (c) Still missing: 분과별 retention 그래프 + 약점 진단 dashboard + 스터디 그룹 공유. (d) Risk: 재수생이 보드 prep 카드 (D-30 board) 를 KMLE prep 혼동. (e) Fix: 학생 segment open + 분과 stats dashboard 학생용.

- **stu-006** (본4 의전원 "연차 많아 retention 느림"):
  (a) Triggered: 서브실습 30개월, KMLE 마지막 spurt. (b) Now solved: OPD Quick-Card 가 실습 시 lookup partial 수혜. (c) Still missing: 의전원 retention 곡선 (slow interval FSRS preset) + 인턴 매칭 정보. (d) Risk: 35-40대 retention 곡선 = 일반 본과 와 다름 — FSRS default 가 over-aggressive. (e) Fix: 의전원 segment FSRS preset (slower interval) + 매칭 정보 채널.

- **stu-007** (본4 휴학 "복학 전 임상감"):
  (a) Triggered: 자원봉사 인턴쉽, 독서. (b) Now solved: Recently Changed 배지 → 휴학 중 가이드 변경 catch-up partial 수혜. (c) Still missing: Re-onboarding 카드 (휴학 N개월 후 핵심 핵심 50) + KMLE 감 유지. (d) Risk: 휴학 1년 후 가이드 1+ 개정 catch-up — 6mo window 배지 만으로는 부족. (e) Fix: 휴학 segment Re-onboarding deck.

- **stu-009** (본4 PhD 병행 "임상 vs 연구 시간"):
  (a) Triggered: 서브실습 + PhD 미팅 + 논문. (b) Now solved: Recently Changed 배지 = RCT 가이드 변경 catch-up partial — strong 수혜 (학생 중 가장 큰 unlock). (c) Still missing: PubMed alert (연구자 layer) + reference manager. (d) Risk: 학생이 RCT 가이드 본문 인용 시 본문 0 byte 와 충돌. (e) Fix: 학생-연구 cross layer + PubMed alert 학생용.

- **stu-011** (본4 스터디 lead "공유 노트"):
  (a) Triggered: 6명 스터디 lead 주 2회, 후배 멘토링. (b) Now solved: Recently Changed 배지 + OPD Quick-Card read-only = 스터디 자료 lookup 가능 — partial 수혜. (c) Still missing: 커뮤니티 공유 노트 + 후배별 진도 추적. (d) Risk: 6명 진도 따로 추적 — 스터디 lead burnout. (e) Fix: 스터디 그룹 mode (다명 진도 dashboard).

→ **학생 22 / R195 partial 수혜 5명 (stu-004/008/009/010/011), 진성 unlock 0명**. 본 R195 = R3/R4 gate 로 학생 핵심 friction 미해결. **β17 KMLE deck + 본과 segment open** = 최우선 학생 Phase E candidate.

---

## 연구자 (13)

> **dominant friction**: PubMed alert / citation manager / IRB / 식약처 / EMR / 통계 / 약물경제 — **임상 surface 외 100%**. R195 6 phase 모두 임상 surface 만 — 연구자 진성 unlock 0%, Recently Changed 배지 만 약한 partial.

- **researcher-001** (RCT designer 10년):
  (a) Triggered: RCT protocol 작성, IRB 제출. (b) Now solved: Recently Changed 배지 = RCT 가이드 변경 catch-up partial. (c) Still missing: PubMed alert, citation manager, IRB 동의서 빌더. (d) Risk: 가이드 변경 6mo 배지 만 = RCT 3년 cycle 와 mismatch. (e) Fix: 연구자 mode + PubMed alert + citation.

- **researcher-002** (기초의학 PhD post-doc):
  (a) Triggered: bench 실험 + manuscript + grant. (b) Now solved: 0% — 모든 R195 feature 임상 surface. (c) Still missing: bench-to-bedside 매핑, 임상의 collaboration 채널. (d) Risk: 기초 연구자 = clinical guideline 메타만 보고 임상 의미 오해 risk. (e) Fix: bench-to-bedside cross-reference + collaboration 채널.

- **researcher-003** (의료통계 / Epi):
  (a) Triggered: R/SAS 분석 + 통계 자문. (b) Now solved: Recently Changed 배지 = RCT trends partial — 약함. (c) Still missing: 분과별 통계 표준 카드 + EHR cleaning helper. (d) Risk: 통계 분석 시 가이드 메타만 인용 → manuscript reviewer 가 본문 인용 요구. (e) Fix: 통계 가이드 메타 + 본문 인용 안내.

- **res-rct-001** (RCT designer 5년):
  (a) Triggered: IRB + protocol + manuscript. (b) Now solved: Recently Changed 배지 partial. (c) Still missing: RCT 가이드 변경 push 알람 (배지 만으로는 부족) + IRB 양식. (d) Risk: 6mo 배지 = RCT protocol 1차 변경 catch 가능 but 미세 변경 miss. (e) Fix: push 알람 + 분과별 RCT 추적.

- **res-basic-001** (기초 PhD post-doc):
  (a) Triggered: bench + manuscript + 학회. (b) Now solved: 0%. (c) Still missing: bench-to-bedside 메타 + 임상의 매칭. (d) Risk: 기초 → 임상 매핑 잘못 시 미스리딩. (e) Fix: translational 가이드 cross-link.

- **res-stat-001** (의료통계 분석가):
  (a) Triggered: R/SAS + 통계 자문 + 교육. (b) Now solved: 0%. (c) Still missing: 분과별 통계 표준 카드 + 교육 자료 export. (d) Risk: 통계 분석가 = 가이드 외부 사람 — 임상 surface 적합 X. (e) Fix: 통계 helper Phase F+.

- **res-hec-001** (보건경제학자):
  (a) Triggered: 보건경제 분석 + 정책 자문. (b) Now solved: Recently Changed 배지 = 정책 변경 catch-up partial. (c) Still missing: 보험 청구 데이터 접근 + 정책 변경 알람. (d) Risk: 정책 6mo 배지 = 보험 변경 cycle 와 mismatch (분기별). (e) Fix: 분기별 정책 알람 + 보험 catalog.

- **res-clin-001** (임상시험 coordinator):
  (a) Triggered: 환자 enrollment + protocol + IRB. (b) Now solved: 0%. (c) Still missing: enrollment dashboard + protocol 다과제 관리. (d) Risk: coordinator = 의사 X — 임상 카드 적합도 낮음. (e) Fix: coordinator mode.

- **res-reg-001** (regulatory):
  (a) Triggered: 식약처 protocol + IND. (b) Now solved: Recently Changed 배지 = 식약처 catch-up partial. (c) Still missing: 식약처 가이드 변경 push + IND 양식. (d) Risk: 식약처 cycle = 분기 / 가이드라인 = 연 — frequency mismatch. (e) Fix: 식약처 segment alert.

- **res-device-001** (의료기기 임상):
  (a) Triggered: 기기 protocol + FDA/식약처 매핑. (b) Now solved: 0%. (c) Still missing: 기기-약물 분리 가이드 + FDA-식약처 매칭표. (d) Risk: 기기 가이드 surface 부재. (e) Fix: 기기 카테고리 Phase F+.

- **res-pharma-001** (약물경제학):
  (a) Triggered: cost-effectiveness + 보험 청구. (b) Now solved: Recently Changed 배지 = 보험 변경 partial. (c) Still missing: cost-effectiveness 데이터 + 약물 보험 변경. (d) Risk: 약물 보험 변경 cycle = 월 / 배지 = 6mo. (e) Fix: 월별 약물 보험 alert.

- **res-it-001** (Health IT 연구자):
  (a) Triggered: EMR + ML/AI 분석. (b) Now solved: 0%. (c) Still missing: EMR 데이터 cleaning helper + AI 가이드 변경. (d) Risk: AI 가이드 변경 frequency 높음. (e) Fix: AI category alert.

- **res-pub-001** (보건학 정책):
  (a) Triggered: 인구 분석 + 정책 자문. (b) Now solved: Recently Changed 배지 = 정책 partial. (c) Still missing: 인구 데이터 접근 + 정책 dashboard. (d) Risk: 인구 데이터 = 임상 surface 외. (e) Fix: 보건학 mode.

→ **연구자 13 / R195 partial 수혜 6명 (Recently Changed 배지 만), 진성 unlock 0명**. **β12 PubMed alert + citation manager + 분과별 push** = Phase E 연구자 candidate 두 번째.

---

## NICU candidates (소아 R1-R2 + 신생아과 펠로우 + 인접 ~10)

> **dominant friction**: 신생아 GA-corrected dose / 미숙아 mg/kg/dose / BPD/NEC/IVH score / NICU 회진 SOAP. Phase C neonate 4 calc + 11 소아 drug = partial 수혜 but full registry (모든 NICU drug + GA-corrected helper) 잔존.

- **r1-peds-002** (R1 NICU rotation "30주 미숙아"):
  (a) Triggered: NICU 회진 10-15명 daily, 신생아 산소/호흡 setting. (b) Now solved: Phase C neonate 4 calc + 11 소아 drug = partial 수혜 — Cockcroft-Gault 미적용 (소아 eGFR) but 체중 lookup OK. Quick-Card 미니 GA helper partial. (c) Still missing: NICU dose v2 full (모든 약물 GA-corrected) + IVH/NEC/BPD score 자동. (d) Risk: GA-corrected 미세 dose (10% 차이) 가 신생아 안전 critical — partial helper 시 over-confidence. (e) Fix: NICU dose v2 full registry + GA helper 강제 input.

- **r2-peds-002** (R2 NICU):
  (a) Triggered: NICU lead R2, fellow 부담 prep. (b) Now solved: Phase C 11 소아 drug 일부 NICU 적용 + Quick-Card 미니. (c) Still missing: NICU dose v2 + 보호자 brief 카드 (영아 사망 대화). (d) Risk: R2 = NICU lead but R3 gate 차단으로 board prep 미수혜. (e) Fix: NICU segment open R1-R2 + 보호자 framework.

- **r3-peds-002** (R3 소아 보드 + NICU):
  (a) Triggered: 보드 prep D-30 + NICU 회진. (b) Now solved: Phase D 소아 5 card 직접 매칭 (KPS + 영유아 발달) + Phase C 소아 drug. (c) Still missing: NICU dose v2 full + 보드 prep deck 분량 (5장 부족). (d) Risk: 보드 5장 = 실 KPS 100+ 와 mismatch. (e) Fix: 소아 deck 확장 + NICU dose v2.

- **r4-peds-002** (R4 NICU fellow 합격 "23주 600g"):
  (a) Triggered: NICU 회진 lead, 초미숙아 cases, 보드 prep. (b) Now solved: Phase D 소아 board card partial + Phase C neonate 4 calc partial. (c) Still missing: NICU dose v2 full + BPD/NEC/IVH score 자동 + 초미숙아 dose registry. (d) Risk: 23주 600g = 0.5mL dose — 모든 R195 helper 가 standard term + 만삭 weight 기준 → 초미숙아 적용 시 큰 오차. (e) Fix: 초미숙아 dose 전용 layer.

- **r4-peds-003** (R4 소아응급 fellow):
  (a) Triggered: 소아응급실 lead shift, 외상+패혈증. (b) Now solved: Phase D 소아 board card cross-reuse + Phase C 소아 drug + Recently Changed 배지. (c) Still missing: 소아응급 deck 별도 (PEM 분리) + PECARN/Westley/PEWS 자동. (d) Risk: 소아응급 = 신생아 + 영유아 + 청소년 = age band 별 카드 부재. (e) Fix: 소아응급 age band 카드.

- **att-peds-005** (소아과 교수 NICU 24/7):
  (a) Triggered: NICU lead + 교육 + 학회. (b) Now solved: Phase D 강의 case cross-reuse partial. (c) Still missing: NICU dose v2 + 교육 자료 export. (d) Risk: 교수 = NICU 카드를 강의 reuse but 본문 0 byte → 강의 자료 부족. (e) Fix: 강의 export mode (메타데이터만).

- **fel-pedscard-001** (소아 심장 펠로우):
  (a) Triggered: 소아 cath, ECMO 결정. (b) Now solved: Phase D partial — but 소아 cath 카드 부재. (c) Still missing: 소아 심장 sub-deck + ECMO 결정 framework. (d) Risk: ECMO 결정 = 위중 + 가이드 변경 잦음. (e) Fix: 소아 심장 sub-category.

- **r1-peds-001** (소아과 R1 일반):
  (a) Triggered: 소아 외래 + 회진. (b) Now solved: Phase C 소아 drug + Quick-Card. (c) Still missing: 영유아 vs 청소년 sub-deck. (d) Risk: R1 = 일반 소아 but NICU rotation 진입 시 GA helper 부재. (e) Fix: NICU rotation segment.

- **r2-peds-001** (R2 소아 일반):
  (a) Triggered: 소아 환자 lead. (b) Now solved: Phase C 11 소아 drug + Recently Changed. (c) Still missing: R2 lead 보호자 framework. (d) Risk: 만성 소아 (asthma + atopy 동반) multi-condition friction. (e) Fix: 만성 소아 multi-condition (β10 cross).

- **att-peds-001** (소아과 교수 일반):
  (a) Triggered: 외래 + 교육. (b) Now solved: Phase D partial + Quick-Card. (c) Still missing: 만성 소아 + 교육 자료. (d) Risk: 만성 소아 동반 = β10 와 cross. (e) Fix: 만성 소아 multi-cond.

→ **NICU candidates 10 / partial 수혜 8명 (Phase C+D), 진성 unlock 2명 (r3-peds-002 + r4-peds-002)**. **β15 NICU dose v2 full** = Phase E 안전 critical 3순위.

---

## Multi-condition β10 (~12)

> **dominant friction**: 만성 동반질환 (DM + HTN + CKD + CAD 동시 외래) — OPD Quick-Card = single-guideline 만. Phase B single-card design = β10 fundamentally 미해결.

- **att-im-005** (호흡기 교수 senior "외래 5분"):
  (a) Triggered: 외래 5분 진료, ICU 자문. (b) Now solved: OPD Quick-Card 1 entry = 호흡기 가이드 partial — but COPD+심부전+DM 동반 시 single-card 부족. (c) Still missing: multi-guideline simultaneous view + 동반질환 drug interaction. (d) Risk: COPD inhaler + DM SGLT2 + 심부전 ARNI 동시 조정 시 single-card 가 over-simplify. (e) Fix: multi-condition compound view.

- **fel-renal-001** (신장 펠로우):
  (a) Triggered: 투석 unit + KDIGO. (b) Now solved: Recently Changed 배지 + Quick-Card. (c) Still missing: KDIGO + KSC (심장) cross-reference (CKD+CAD 환자). (d) Risk: 신장 환자 = 심혈관 동반 95% — single-card 부족. (e) Fix: 신장-심혈관 cross-card.

- **priv-im-001** (개원의 내과):
  (a) Triggered: 외래 50건/일. (b) Now solved: Quick-Card + Recently Changed strong 수혜. (c) Still missing: DM+HTN+이상지질혈증 compound card. (d) Risk: 개원의 외래 = 70% 만성 동반질환 — single-card 가 진료 시간 압박. (e) Fix: 개원의 compound card.

- **r1-fm-005** (R1 가정의학):
  (a) Triggered: 외래 + 회진. (b) Now solved: Quick-Card + Recently Changed. (c) Still missing: 가정의학 = 동반질환 lead — single-card 부족. (d) Risk: 가정의 = 동반질환 traffic — multi-card 핵심. (e) Fix: 가정의 multi-condition default.

- **r3-im-001** (R3 심장 보드 β2):
  (a) Triggered: 외래 + 보드. (b) Now solved: Phase D 내과 board + Quick-Card. (c) Still missing: 심장-신장-DM cross-reference 카드. (d) Risk: 보드 prep 시 single-disease 만 — 임상 = compound. (e) Fix: 보드 deck 에 compound case 추가.

- **r3-im-002** (R3 내분비):
  (a) Triggered: DM 외래 + 보드. (b) Now solved: Phase D 내과 board (DM/CKD) partial. (c) Still missing: DM+CKD+CAD compound view. (d) Risk: 내분비 = 95% compound. (e) Fix: 내분비 multi-cond.

- **att-fm-001** (가정의학 교수):
  (a) Triggered: 외래 + 교육. (b) Now solved: Quick-Card. (c) Still missing: 가정의 = compound default — single-card 부족. (d) Risk: 동반질환 = 가정의 60% 외래. (e) Fix: 가정의 compound default mode.

- **att-fm-005** (가정의학 교수 senior):
  (a) Triggered: 외래 senior. (b) Now solved: Quick-Card + Recently Changed. (c) Still missing: senior = 다질환 환자 70% — compound 절실. (d) Risk: senior 환자 = polypharmacy. (e) Fix: polypharmacy view.

- **priv-fm-001** (개원의 가정의학):
  (a) Triggered: 외래 80건/일. (b) Now solved: Quick-Card + 보험 카드 partial. (c) Still missing: 개원 가정의 = compound 90% — single-card 부족. (d) Risk: 외래 시간 압박 + 동반질환. (e) Fix: compound + 보험 통합.

- **r1-fm-001** (R1 가정의학 일반):
  (a) Triggered: 외래 + 회진. (b) Now solved: Quick-Card. (c) Still missing: 가정의 R1 = compound 학습 — single-card 부족. (d) Risk: R1 학습 시 single-card 만 = 실 임상 mismatch. (e) Fix: 가정의 R1 compound 학습 mode.

- **fel-endo-001** (내분비 펠로우):
  (a) Triggered: DM 외래 senior + 갑상선. (b) Now solved: Quick-Card + Recently Changed. (c) Still missing: DM+CKD+CAD compound + FRAX. (d) Risk: 내분비 = 95% compound. (e) Fix: 내분비 compound + FRAX.

- **r2-fm-001** (R2 가정의학):
  (a) Triggered: 외래 R2. (b) Now solved: Quick-Card + Recently Changed. (c) Still missing: 가정의 R2 = compound 임상 prep. (d) Risk: R2 lead 시 compound 미학습. (e) Fix: 가정의 R2 compound segment.

→ **β10 multi-condition 12 / Quick-Card single-entry partial 수혜 12명, 진성 unlock 0명**. **β10 multi-guideline simultaneous view** = Phase E 가정/내과 외래 surface 핵심.

---

## β17+ emergent (새 friction)

1. **β17 KMLE deck format mismatch**: 학생 22명 — Phase D 카드 = 분과 board (R3/R4 stem) but KMLE = 야마 핵심 30 분과별. Format 다르고 학생 segment 차단. **KMLE 야마 deck 학생 segment open** 필요.

2. **β18 PBL international cross-reference**: stu-008 / stu-009 / stu-004 — 한국 가이드 ↔ 국제 (UpToDate/Harrison) 비교 view 부재. Quick-Card = 한국 가이드 만. **cross-reference 카드** 필요.

3. **β19 발표 자료 export 부재**: stu-008 PBL / stu-011 스터디 lead / att-peds-005 교수 강의 — Quick-Card / 카드 메타 → 발표 PPT export 차단 (본문 0 byte 와 충돌). **메타데이터 export (deep link + 메타만) mode** 필요.

4. **β20 NICU GA-corrected dose lookup 부재**: r1-peds-002 / r4-peds-002 / fel-pedscard-001 — Phase C neonate 4 calc 가 GA term 만 (28w/32w/36w/만삭) 4-band — 미숙아 23-27w + 일령 0-28일 finer 부재. **GA-corrected dose v2 full registry** 필요.

5. **β21 multi-condition compound flag**: 12 multi-cond personas — Quick-Card single-card 만 — DM+HTN+CKD 동시 entry 진입 시 "compound mode" toggle 부재. **compound flag + multi-card simultaneous view** 필요.

---

## Recurring 잔존 54 clusters

- **Cluster A: 학생 segment 차단 (11명)** — R3/R4 gate 로 본3/본4 22 중 11 (stu-001/002/003/005/006/007 + stu-008/009/010/011 일부 partial). KMLE deck + 학생 OPD read-only mode 부재.

- **Cluster B: 연구자 임상 surface 외 (13명)** — 100% PubMed/citation/IRB/식약처/EMR/통계/약물경제. Recently Changed 배지 만 partial. β12 PubMed alert + citation manager 필수.

- **Cluster C: NICU GA-corrected 부재 (4명)** — Phase C 4 calc partial but 초미숙아 23-27w + 일령 0-28일 finer 부재. NICU dose v2 full.

- **Cluster D: multi-condition compound (12명)** — Quick-Card single-card 만. 가정/내과/내분비 외래 daily 60-95% compound — 진성 미해결.

- **Cluster E: 시즌 진성 carry (5명)** — 마취 R3/R4 2명 + 정신 R3/R4 3명. Phase D 미커버 분과 — Phase E 마취/정신 board card 빠른 follow-up.

- **Cluster F: 마이너 분과 entry seed (5명)** — 안과 / 병리 / 영상 / ENT — 가이드 entry 자체 부재. Phase F+ niche.

- **Cluster G: emergent UI (6명)** — FSRS due date preview / deep link guard / deck coverage warning / MgSO4 임상 오해 risk — Round 196 polish quick-fix.

- **Cluster H: 발표/export mode 부재 (3명)** — 학생 PBL + 스터디 lead + 교수 강의. 메타 export mode.

---

## Phase E candidates (top 5)

| Candidate | Persona | Severity | Cost | Combined score |
|---|---|---|---|---|
| **Multi-guideline compound view (β10)** | 12 (가정/내과/내분비 외래) | medium-high (daily 외래 60-95%) | heavy (2-3 round, Quick-Card refactor) | 7.5/10 |
| **NICU dose v2 full + GA helper (β15)** | 10 (R1-R4 NICU + 펠로우 + 교수) | high (안전 critical, 0.5mL dose 오차) | moderate (Phase C extension, 1-2 round) | **8.0/10** |
| **PubMed alert + citation manager (β12)** | 13 (연구자 100%) | medium (cycle = 3년, 6mo 배지 partial) | heavy (외부 API + parsing) | 6.0/10 |
| **학생 KMLE 야마 deck (β17)** | 11-22 (본3+본4) | medium (학생 = 베타 ex-scope but 마케팅 channel) | low (35 card 인프라 reuse, KMLE 야마 입력) | 7.0/10 |
| **마취/정신 board cards (Phase D 연장)** | 5 (시즌 진성 carry) | medium (시즌 D-30 만) | low (Phase D 인프라 reuse, 1 round 2 분과) | 6.5/10 |

**Recommendation: NICU dose v2 full + GA helper (β15)** — 이유:
1. **안전 critical** — 23주 600g 초미숙아 0.5mL dose = 의료 사고 직접 risk. 다른 candidate 는 학습/연구 surface (안전 X 또는 indirect).
2. **Cost moderate** — Phase C 인프라 (4 neonate calc + 11 소아 drug) 직접 확장. 1-2 round 가능.
3. **Persona 10명 = 가장 underserved cluster** — 베타 시점 의료 사고 발생 시 SaMD compliance + 면책 risk 직접 hit.
4. **Spillover** — NICU dose 인프라 → 소아응급 (r4-peds-003) + 만성 소아 multi-cond cross-link. 베타 후 즉시 차순위 multi-cond 안착.

Predicted unlock if shipped: **NICU 10명 + 인접 소아응급 3명 + 만성 소아 cross 2명 = +15 = 78.2% → 84.2% (~+6%)**.

> 차순위 (β10 compound view) 도 +12 unlock 가능하나 Quick-Card refactor cost 가 NICU dose v2 의 2배. 안전 critical priority 로 NICU 1순위.

---

## Saturation revisit

- **현재 78.2% — 진짜 ceiling인가?**: 잔존 54 = 시즌 5 (carry) + OOC 21 (researcher dominant) + Edge 22 (NICU/compound/안과) + emergent 6. 절대 ceiling 아님 — **각 cluster 별 unlock cost 분명**.

- **NICU dose v2 만 land 시**: +15 = **84.2%**. multi-guideline view 추가 시 +12 = **89.0%**. PubMed alert 추가 시 +7 = **91.8%**. 즉 **3 라운드 Phase E 추가 시 91%까지 가능**.

- **진짜 hard ceiling = ~93%**: 시즌 진성 5 (마취/정신 board card 시 해소 가능) + 일부 단발성 emergent — 93% 초과는 niche surface (안과 entry seed + 휴학 retention 곡선 등) → marginal ROI 낮음.

- **78% = beta-ready threshold but not ceiling** — 베타 시 Phase E 1-2 candidate land 시 85-89% 도달 가능. 다만 **베타 사용자 피드백으로 priority 재조정 필수** (예: NICU 카드 사용자 적은데 multi-cond 가 많으면 우선순위 flip).

- **포켓 잔존 가능성**: 학생 segment 가 22명 인데 R3/R4 gate 로 거의 unlock 0 — **학생 KMLE deck Phase E (low cost, high persona) 가 saturation 곡선 outlier**. 학생 mode 단독 land 시 22 명 중 11-15 unlock → **+5-7% saturation jump 가능** (코스트 대비 best ROI).

---

## Core insights (≤5)

1. **NICU dose v2 (β15) = 베타 critical 1순위** — 10 persona, 안전 critical (0.5mL dose 오차), Phase C 인프라 직접 확장 cost moderate. 베타 시 의료 사고 risk 직접 hit, SaMD compliance 측면에서도 land 우선순위.

2. **학생 22명 = best ROI Phase E outlier** — R195 R3/R4 gate 로 unlock 거의 0. KMLE 야마 deck 인프라 reuse + 학생 segment open = low cost (1 round) + +5-7% saturation. 마케팅 channel (베타 학교 outreach) 도 학생 dominant.

3. **연구자 13명 = 임상 surface 외 = 베타 후 surface 확장** — Recently Changed 배지 만 partial 수혜. PubMed alert + citation = 외부 API + parsing heavy cost. 베타 후 surface 확장 phase 적합 (R200+).

4. **β10 compound view = 가정/내과 외래 daily 60-95%** — 12 persona but Quick-Card single-card refactor cost 높음. 베타 사용자 실측 후 priority 재조정 필요 (만성 동반 환자 진료 빈도가 베타 사용자 데이터 와 매치 시 NICU 보다 우선).

5. **β17-β21 emergent 5개 = Round 196 polish 후보** — KMLE deck format / PBL cross-ref / 발표 export / GA-corrected lookup / compound flag — 1 라운드 quick-fix UI 가능. 베타 출시 전 last-touch 적기 — 신규 라운드 dedicate 보다 polish 적용 권장.

---

## Validation 한계

- 잔존 54명 평가 = R195 simulated installed 가정. 실제 EAS build + TestFlight 후 사용자 실측 시 unlock 비율 변동 가능 (특히 학생/연구자 = 베타 phase outside scope).
- β17-β21 emergent 5개 = 페르소나 quote + R195 simulation 기반 hypothesis. 실측 필요.
- NICU dose v2 land 시 +15 unlock 추정 = NICU 10 + 인접 3 + cross 2 — 실제 multi-cond + NICU overlap 발생 시 +12 정도로 보수 평가.
- Phase E top 1 (NICU) 선정 = 안전 critical 우선 — 베타 사용자 분포가 가정/내과 외래 dominant 시 multi-cond view 1순위 변경 가능.
- 학생 KMLE deck = 베타 scope 외 — 마케팅 outreach (학회 메일 + 의대 동아리) 진행도에 따라 priority shift 가능.
- Persona 라이브러리 = GuideOne 친화 phrasing — friction-resolved bias 가능. 베타 실 사용자 인터뷰 검증 필수.
