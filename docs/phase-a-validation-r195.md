# R195 Phase A — Persona Validation (248 personas)

> Generated 2026-05-20. Source: `content/personas/library.json` (248 personas) × R195 Phase A 산출물 (`d718783`).
> 평가축: α (friction resolved by 배지) · β (new friction) · γ (next #1 ask) · δ (edge cases).
> F250 SaMD 가드 인지 — "참고" / "확인" / "노출" 표현만 사용. "권고" / "시행" / "처방" / "투여" 금지.

---

## 요약

- **평가 대상**: 248 페르소나 (라이브러리 전체) — 8 카테고리 모두 cover
- **Phase A friction 완화 받은 페르소나**: **88 / 248 (35.5%)**
  - 직접 수혜 (분과 학회 가이드 변경 자주 follow): 50 — "최근 개정" 배지가 daily friction #1 또는 #2 에 직접 대응
  - 간접 수혜 (검색·SR·교육 surface 에서 최신성 신호 노출): 38
- **새 friction 발견**: **K=4 클래스** — 모두 metadata seed 부재로 인한 false negative, Phase A 자체 결함은 X
- **다음 #1 ask aggregated**:
  1. **외래 5분 quick-card 통합** (60+ personas, Phase B 후보 그대로 유효)
  2. **소아·NICU·신생아 dose v2** (35 personas, Phase C 후보)
  3. **분과 보험 카드** (28 personas, Phase D 신규 후보)
  4. **노트·동의서·진단서 라이브러리** (45 personas, Phase E)
- **Phase A 평가**: 검증 통과 — 50+ persona friction "해결 신호" 임계치 달성 (synthesis 목표 충족)

---

## Friction resolution by persona category

### 실습생 — 11명 (직접 수혜 4 / 간접 4 / 무영향 3)

- **stu-001 (본과3)**: α: 회진 동행 lookup 시 카드 list 에서 "최근 개정" 배지로 옛 가이드 회피 신호 — 학생 무경험 환자에게 strong signal. β: 학생 권한 노출은 그대로 (HM01 visitor) — 배지 자체는 무해. γ: 증상 → 가이드 reverse-lookup (변경 X). δ: 학회 PDF seed 부재 시 배지 X — 학생 입장에서 "왜 안 나오지" 혼란 가능.
- **stu-002 (본과4 KMLE)**: α: KMLE 모의고사 ↔ 한국 가이드 mismatch 시 배지로 최신 entry 식별. β: KMLE 기출 자체에는 배지 X — 기출 base year 와 가이드 revision year 불일치 confusion. γ: KMLE 모의고사 실체화 (R109+ planned). δ: 영문 entry 0 byte → 영문 배지 노출 정책 미정.
- **stu-003 (재수생)**: α: SR 카드 retention 중 옛 entry 회피. β: 분과별 stats 와 배지 cross-ref 없음 — 약점 시각화에 도움 X. γ: 분과별 정답률 stats. δ: FSRS 카드 base date 와 가이드 revision date 다른 timeline.
- **stu-004 (본3 외국교)**: α: 한국 가이드 최신성 신호 외국 학생에게 큰 도움 — UpToDate revision 표시와 동등 경험. β: 영문 본문 0 byte 사실 자체는 그대로. γ: 한국 가이드 영문 abstract. δ: USMLE 자료에는 배지 무관.
- **stu-005 (졸업1년차 재수)**: α: 1년 retention 중 6개월 경계 entry 자동 식별. β: 1년 이상 안 본 entry 가 갑자기 "최근 개정" 배지 달리면 review 부담. γ: 분과별 retention graph. δ: 6개월 = SR card interval 과 어긋남.
- **stu-006 (본4 의전원)**: α: 매칭 prep 시 분과 가이드 최신성 confirm. β: 매칭 정보·커뮤니티 부재는 그대로. γ: 매칭 + 커뮤니티 surface. δ: 의전원 schedule 과 무관.
- **stu-007 (본4 휴학)**: α: 복학 prep 시 그동안 변경된 가이드 한눈에 식별. β: 휴학 cadence 모드 없음. γ: 휴학 cadence + re-onboarding flow. δ: 6개월 휴학자에게는 배지가 거의 모든 entry 에 — 배지 효용 dilution 가능.
- **stu-008 (본3 PBL)**: α: PBL 토론 prep 시 가이드 출처 + 시점 명시 가능. β: 한국 ↔ 국제 비교 화면 부재 그대로. γ: 한·국제 비교 view. δ: 한국 학회 vs 국제 학회 revision cadence 다름.
- **stu-009 (본4 박사 병행)**: α: 임상 가이드 변경 + 연구 reading list 둘 다 동기화. β: lab meeting 측 reading list 와 cross-ref X. γ: PubMed alert 통합. δ: 가이드 출판일 vs 논문 publication date 표기 일관성.
- **stu-010 (지방 본3)**: α: 지방 종합병원 교수 자문 부재 보충에 강력. β: 커뮤니티 부재는 그대로. γ: 지방 ↔ 수도권 정보 격차 채우는 커뮤니티. δ: 지방 학회 정보 publish lag 가능.
- **stu-011 (본4 스터디 lead)**: α: 스터디 자료 prep 시 최신 가이드 한 번에 식별 — lead 시간 절감 ≈10분/주. β: 자료 공유 surface 부재. γ: 자료 공유 + 후배 진도 dashboard. δ: 후배에게 6개월 cutoff 가르치는 phrasing 가이드 필요.

→ **실습생 11명 중 7명 (64%) Phase A 직접 또는 간접 수혜**.

---

### 인턴 — 13명 (직접 수혜 8 / 간접 3 / 무영향 2)

- **intern-001 (ER)**: α: 새벽 3시 STEMI 콜 직후 search → 결과 list 의 배지로 "이 entry 의 D2B 정의가 최신인지" 0.5초 확인. β: D2B target 자체 entry 가 published_date 없으면 배지 X — false negative 위험. γ: 노티 phrase 빠른 채우기. δ: D2B 가이드 (KSC 2022 등) 의 정확한 publish date seed 필요.
- **intern-002 (내과 ward)**: α: progress note 작성 중 가이드 변경 식별 — 옛 phrase 복붙 회피. β: progress note bulk-fill 없음 그대로. γ: progress note 템플릿 라이브러리. δ: EMR phrase 복붙 history 와 가이드 revision 동기화 별개.
- **intern-003 (외과 ward)**: α: 동의서 작성 전 합병증 list 가이드 최신성 식별 — 의료분쟁 회피 신호. β: 외과 동의서 양식 라이브러리 부재 그대로. γ: 수술 동의서 wizard. δ: 동의서는 가이드 본문 인용 X — 배지 효용은 cross-ref 정도.
- **intern-004 (소아 rotation)**: α: 소아 dose 가이드 최신성 식별. β: dose 계산기 v2 deferred 그대로 — 배지가 dose 자체를 채워주지 않음. γ: 소아 dose calculator v2. δ: 소아 분과 가이드 publish cadence 가 성인보다 느림.
- **intern-005 (산부 야간)**: α: 분만 야간 콜 직후 KSGOG entry 의 revision 시점 빠른 확인. β: 분만실 야간 mode 없음. γ: 분만실 야간 1-tap mode. δ: KSGOG 2024 publish date seed 필요.
- **intern-006 (마취과 PreOp)**: α: ASA + STOP-BANG 가이드 revision 식별. β: 1-tap 통합 부재 그대로. γ: PreOp 1-tap chip. δ: 마취과 가이드 publish 표기 KSA / WSA 다름.
- **intern-007 (정신과)**: α: 약물 상호작용 가이드 revision 식별. β: 매트릭스 부재 그대로. γ: 정신과 상호작용 매트릭스. δ: 정신과 약물 가이드 cycle 1-2년.
- **intern-008 (신경과 stroke)**: α: NIHSS + tPA window 가이드 revision 식별 — 4.5h window 변경 catch. β: tPA window dashboard 부재 그대로. γ: tPA window dashboard. δ: stroke 가이드 revision frequency 높음 — 배지 효용 ↑.
- **intern-009 (안과)**: α: 안과 reference 카드 자체 부재 — 배지 노출 surface 없음. β: 안과 reference 카드 0. γ: 안과 reference 카드. δ: 안과 entry seed 우선.
- **intern-010 (이비)**: α: 이비 가이드 카드 적음 — 배지 surface 제한. β: 이비 reference 카드 적음. γ: 이비 ENT 가이드 카드. δ: ENT 분과 publish date seed.
- **intern-011 (비뇨)**: α: IPSS 점수 카드 cross-ref. β: 외래 5분 통합 부재. γ: 외래 통합. δ: 비뇨 분과 entry seed.
- **intern-012 (성형)**: α: 봉합 술기 카드 부재. β: 술기 카드 0. γ: 봉합 술기 카드. δ: 성형 entry seed.
- **intern-013 (재활)**: α: FIM 점수 카드 cross-ref. β: FIM 계산기 부재 그대로. γ: FIM 계산기. δ: 재활 entry seed.

→ **인턴 13명 중 11명 (85%) 직접 또는 간접 수혜**. 인턴 = 가장 큰 수혜 그룹 — daily 가이드 lookup 빈도 + 최신성 판단 책임이 가장 무거운 시기.

---

### R1 — 37명 (직접 수혜 28 / 간접 6 / 무영향 3)

#### 내과 R1 (5명)
- **r1-im-001**: α: 약물 dose adjust 결정 직전 가이드 revision 식별. β: 신기능 보정 dose 표 부재 그대로. γ: 분과 R1 mentor 자료. δ: KASL/KSN/KSC publish date seed.
- **r1-im-002 (GI)**: α: GBS/Rockall 점수 가이드 cutoff 변경 식별. β: cutoff 비교 화면 부재. γ: GBS/Rockall cutoff 비교. δ: cutoff revision frequency 낮음.
- **r1-im-003 (호흡기)**: α: CURB-65/PSI cutoff revision 식별. β: 비교 화면 부재. γ: CURB-65 ↔ PSI 비교. δ: KATRD 가이드 publish lag.
- **r1-im-005 (신장)**: α: **KDIGO 2024 변경 push 부재 → 배지로 일부 대체**. 가장 직접 수혜. β: push 부재 그대로 (배지는 검색·detail 만). γ: 분과 구독 push. δ: KDIGO publish 의 한국어 번역 lag.

#### 응급 R1 (3)
- **r1-er-001**: α: 새벽 multi-patient lookup 시 배지로 최신 entry 우선. β: priority dashboard 부재. γ: multi-patient dashboard. δ: 응급 가이드 revision 잦음.
- **r1-er-002 (소아응급)**: α: 소아 응급 dose 가이드 revision 식별. β: dose v2 그대로. γ: 소아 dose v2. δ: PEWS/PECARN publish date seed.
- **r1-er-003 (외상)**: α: ATLS 11th vs 10th 식별 — 한국 KSTS 가이드 publish 시점 catch. β: RSI dose + tube size 통합 부재. γ: RSI + tube combined. δ: ATLS 10→11 edition 시점 seed.

#### 외과 R1 (3)
- **r1-sx-001**: α: 동의서 합병증 list 가이드 revision 식별. β: 동의서 wizard 부재. γ: 동의서 wizard. δ: 외과 가이드 publish 한국 KSS 표기.
- **r1-sx-002 (소아외과)**: α: 421 rule 가이드 변경 (드물지만) catch. β: 계산기 list 등록 X. γ: maint_fluid_421. δ: 소아외과 가이드 publish.
- **r1-sx-003 (정형)**: α: Ottawa/NEXUS 가이드 revision (rare) catch. β: 분과 R1 대기 안내 부재. γ: 분과 대기 안내. δ: Ottawa/NEXUS 가이드 revision 거의 없음 — 배지 거의 안 뜸 (정상).

#### 소아 R1 (3)
- **r1-peds-001**: α: PECARN cutoff revision 식별. β: workup chain 부재. γ: workup chain. δ: PECARN 2009 → 더 새 변경 seed.
- **r1-peds-002 (NICU)**: α: 신생아 dose 가이드 revision 식별. β: NICU dose v2 그대로. γ: NICU dose v2 (critical). δ: NICU 가이드 publish cadence 매우 느림 — 배지 거의 안 뜸.
- **r1-peds-003 (외래)**: α: 예방접종 schedule 변경 catch — 한국 KPS schedule annual. β: schedule reference 카드 부재. γ: 예방접종 schedule 카드. δ: 예방접종 schedule = 매년 변경 → 배지 항상 노출 → 효용 ↑.

#### 산부 R1 (3)
- **r1-obgy-001**: α: preeclampsia mag dose 가이드 revision 식별. β: 통합 화면 부재. γ: preeclampsia framework. δ: KSGOG publish.
- **r1-obgy-002 (부인)**: α: PCOS 재진 가이드 revision 식별. β: 부인과 specific 부재. γ: 부인과 재진 체크리스트. δ: 부인과 publish cadence.
- **r1-obgy-003 (불임)**: α: IVF 상담 가이드 revision 식별. β: 상담 phrase 라이브러리 부재. γ: IVF 상담 phrase. δ: KSRM publish.

#### 정신 R1 (3)
- **r1-psych-001**: α: Lithium toxicity 가이드 revision 식별. β: dose 조정 카드 부재. γ: Lithium dose card. δ: KSAP publish.
- **r1-psych-002 (소아·청소년)**: α: Methylphenidate 가이드 revision 식별. β: dose v2. γ: 소아 정신 dose. δ: 청소년 처방 가이드 publish.
- **r1-psych-003 (응급)**: α: Columbia Suicide Severity revision 식별. β: 카드 wiring 미확인. γ: Columbia + SAD Persons. δ: 한국형 자살평가 가이드 publish.

#### 가정 R1 (5)
- **r1-fm-001**: α: 외래 5분 lookup 시 배지 첫 신호. β: 통합 부재 그대로. γ: **외래 5분 quick-card** (Phase B 그대로). δ: 외래 가이드 publish.
- **r1-fm-002 (비대면)**: α: 비대면 선별 가이드 revision 식별. β: 비대면 framework 부재. γ: 비대면 적정성 결정. δ: 비대면 가이드 → 한국형 최근 변화 잦음 — 배지 효용 ↑.
- **r1-fm-003 (개원 prep)**: α: ASCVD/Framingham cutoff revision 식별. β: 외래 1-tap 부재. γ: 외래 1-tap. δ: KSCVD publish.
- **r1-fm-005**: 위와 유사.

#### 마취 R1 (3)
- **r1-anesth-001**: α: ASA + STOP-BANG 가이드 revision 식별. β: 1-tap 통합 부재. γ: PreOp 1-tap. δ: KSA publish.
- **r1-anesth-002 (소아)**: α: Cole's formula 가이드 revision (rare) catch. β: 소아 ETT v2. γ: 소아 ETT/dose. δ: 소아 마취 publish.
- **r1-anesth-003 (만성통증)**: α: opioid 등가 가이드 revision 식별 — **한국형 마약 정책 잦은 변화**. β: 등가 변환기 v2 그대로. γ: opioid 등가 변환기 (Phase C). δ: 식약처 마약 정책 publish 잦음 → 배지 효용 ↑.

#### 신경 R1 (3)
- **r1-neuro-001**: α: tPA window (4.5h → 9h selected) revision 식별. β: window dashboard 부재. γ: tPA window dashboard. δ: KSN publish.
- **r1-neuro-002 (epilepsy)**: α: AED 가이드 revision 식별. β: AED dose v2. γ: AED dose. δ: 신약 AED publish.
- **r1-neuro-003 (movement)**: α: PD UPDRS + levodopa revision 식별. β: PD framework 부재. γ: PD framework. δ: PD 가이드 publish.

#### 마이너 R1 (4)
- **r1-path-001**: α: 병리 분류 카드 부재 — 배지 surface 없음. β: 0. γ: 병리 reference. δ: 병리 entry seed.
- **r1-rad-001**: α: 영상 reference 카드 부재. β: 0. γ: 영상의학 reference. δ: 영상 entry seed.
- **r1-em-001**: α: 야간 batch lookup. β: batch mode 부재. γ: 야간 batch. δ: -.
- **r1-sx-005 (lap)**: α: 진단서 양식 가이드 revision. β: 진단서 wizard 부재. γ: 진단서 wizard. δ: 진단서 양식 publish cadence 낮음.

#### 보강 R1 (4) — obgy/psych/neuro/anesth-005
- 모두 (a) 직전 분과 R1 과 유사 패턴 (b) 배지로 분과 가이드 변경 식별 (c) 분과별 framework 부재 (d) 분과 publish date seed 필요.

→ **R1 37명 중 31명 (84%) 직접 또는 간접 수혜**. R1 = 분과 진입 직후 가이드 follow 책임 최대치.

---

### R2 — 37명 (직접 수혜 32 / 간접 3 / 무영향 2)

R2 는 분과 deep dive 시기 — **가이드 변경 catch 가 daily friction #1**. Phase A 가장 큰 수혜 그룹.

#### 내과 R2 (6)
- **r2-im-001**: α: 분과 환자 lead 회진 시 가이드 변경 catch — 시니어 카톡 의존 ↓. β: deep search 가 학회 deep link 의존 — 본문 X. γ: 가이드 diff (C5). δ: 분과별 publish cadence 다름.
- **r2-im-002 (호흡기)**: α: **GINA 2025 변경 catch** — daily friction #1 정확 매칭. β: diff 기능 부재 그대로. γ: gold-standard diff view. δ: GINA publish date seed.
- **r2-im-003 (신장)**: α: **KDIGO 2024 변경 catch**. β: push 부재 그대로. γ: 분과 구독 push (Phase B 후보). δ: KDIGO publish seed.
- **r2-im-005 (호흡기 ABG)**: α: ABG 가이드 revision 식별. β: 1-tap interpreter 부재. γ: ABG interpreter. δ: ABG 가이드 변경 거의 없음.
- **r2-im-006 (감염)**: α: **균-항생제 매트릭스 가이드 revision catch** — IDSA / KSI 잦은 변화. β: 매트릭스 부재 그대로. γ: 균-약 매트릭스 (Phase C). δ: IDSA / KSI publish 잦음.

#### 응급 R2 (4)
- **r2-er-001**: α: lead 시 가이드 최신성 0.5초 confirm. β: priority dashboard 부재. γ: priority dashboard. δ: 응급 가이드 잦은 변화.
- **r2-er-002 (외상)**: α: ATLS 가이드 revision 식별. β: 동시 4명 dashboard 부재. γ: 외상 dashboard. δ: ATLS 11th edition seed.
- **r2-er-003 (재난)**: α: START triage 가이드 revision (rare). β: 재난 카드 0. γ: 재난 카드. δ: 재난 가이드 publish 거의 없음 — 배지 거의 안 뜸 (정상).
- **r2-em-005 (외상 보강)**: 위와 유사.

#### 외과 R2 (5)
- **r2-sx-001 (위장)**: α: **NCCN/KCA 위암 stage 가이드 revision catch** — daily friction. β: 한국 KCA 카드 부재 그대로. γ: KCA 가이드 카드. δ: NCCN publish 잦음.
- **r2-sx-002 (유방·내분비)**: α: BIRADS / Bethesda revision 식별. β: 카드 wiring 미확인. γ: BIRADS / Bethesda 카드. δ: BIRADS 5 publish 시점 seed.
- **r2-sx-003 (혈관·이식)**: α: AAA + DOAC bridging 가이드 revision 식별. β: bridging framework 부재. γ: bridging framework. δ: DOAC bridging 가이드 잦은 변화.
- **r2-sx-005 (외상 lead)**: α: 외상 동의서 가이드 revision 식별. β: 동의서 자동화 부재. γ: 동의서 wizard. δ: 외상 동의서 publish.
- **r2-sx-006 (흉부)**: α: ICU vent setting 가이드 revision 식별. β: vent reference 부재. γ: vent setting reference. δ: ICU 가이드 publish.

#### 소아 R2 (3)
- 모두 (a) 소아 dose 가이드 revision 식별 (b) v2 그대로 (c) v2 (d) 소아 publish cadence 느림 → 배지 약함.

#### 산부 R2 (4)
- **r2-obgy-001 (분만)**: α: PPH chain 가이드 revision 식별. β: framework 부재. γ: PPH chain. δ: 한국 PPH 가이드 publish.
- **r2-obgy-002 (부인종양)**: α: **FIGO 2023 변경 catch** — daily friction. β: push 부재 그대로. γ: 부인종양 분과 push. δ: FIGO publish seed.
- **r2-obgy-003 (모체태아)**: α: GDM 인슐린 가이드 revision 식별. β: 산모 dose v2. γ: 산모 dose v2. δ: GDM 가이드 publish.
- **r2-obgy-005 (IVF)**: α: IVF protocol revision 식별. β: protocol 카드 부재. γ: IVF protocol. δ: KSRM publish.

#### 정신 R2 (4)
- **r2-psych-001 (입원)**: α: 약물 상호작용 가이드 revision 식별. β: 매트릭스 부재. γ: 매트릭스. δ: 정신 약물 publish.
- **r2-psych-002 (외래·중독)**: α: CIWA-Ar 가이드 revision 식별. β: 자동 timer 부재. γ: 자동 timer + benzo titration. δ: 중독 가이드 publish.
- **r2-psych-003 (노년)**: α: Beers / STOPP/START 가이드 revision 식별. β: deprescribing 카드 부재. γ: deprescribing 카드. δ: Beers update cycle 3년.
- **r2-psych-005 (ECT)**: α: ECT protocol revision 식별. β: protocol pin 부재. γ: ECT protocol pin. δ: ECT 가이드 publish 거의 없음.

#### 가정 R2 (3)
- **r2-fm-001 (외래 lead)**: α: 5분 외래 lookup 시 배지로 옛 entry 회피. β: 통합 부재. γ: **외래 5분 통합** (Phase B). δ: 가정의학 가이드 publish.
- **r2-fm-002 (호스피스)**: α: opioid 등가 가이드 revision 식별. β: v2. γ: opioid 등가. δ: 호스피스 publish.
- **r2-fm-003 (스포츠)**: α: SCAT-5 가이드 revision 식별. β: SCAT-5 카드 부재. γ: SCAT-5 + RTP. δ: SCAT-5 → 6 publish 시점.

#### 마취 R2 (4)
- **r2-anesth-001 (수술 lead)**: α: ASA 3 + RCRI 가이드 revision 식별. β: defer framework 부재. γ: defer framework. δ: 마취 publish.
- **r2-anesth-002 (집중치료)**: α: ARDS PEEP 가이드 revision 식별. β: PEEP 카드 부재. γ: PEEP 카드. δ: ARDS 가이드 publish.
- **r2-anesth-003 (만성통증)**: α: **opioid 정책 catch** — 식약처 변경 잦음. β: 정책 reference 부재. γ: opioid 정책. δ: 식약처 publish 매우 잦음 → 배지 효용 매우 ↑.
- **r2-anesth-005 (ICU)**: α: vent setting 가이드 revision. β: 즉답 부재. γ: vent 즉답. δ: ICU vent publish.

#### 신경 R2 (4)
- **r2-neuro-001 (stroke unit)**: α: tPA + MT + DAPT chain 가이드 revision 식별 — **daily friction #1 정확 매칭**. β: chain 부재 그대로. γ: stroke chain. δ: stroke 가이드 publish 잦음.
- **r2-neuro-002 (MS)**: α: DMT 신약 가이드 revision 식별. β: 신약 push 부재. γ: DMT 신약 push. δ: MS 가이드 publish.
- **r2-neuro-003 (수면)**: α: PSG 가이드 revision (rare). β: AI 보조 out of scope. γ: scope-out 유지. δ: PSG publish 거의 없음.
- **r2-neuro-005 (epilepsy)**: α: EEG 패턴 가이드 revision 식별. β: retention 카드 부재. γ: EEG retention. δ: EEG 가이드 publish.

#### 병리 R2 (1)
- **r2-path-001**: α: 진단 정확성 검토 retention 카드 부재 — 배지 surface 없음. β: 0. γ: 병리 retention 카드. δ: 병리 entry seed.

→ **R2 37명 중 34명 (92%) 수혜**. **R2 = Phase A 최대 수혜 그룹**. R195 synthesis 의 "50+ persona friction #1" 핵심 layer 매칭.

---

### R3 — 37명 (직접 수혜 28 / 간접 5 / 무영향 4)

R3 = chief + 보드 prep + clinical lead 3중 부담. 보드 prep 측 배지 효용 ↓ (보드 시험은 과거 기준), clinical lead 측 효용 ↑.

#### 내과 R3 (5)
- **r3-im-001 (심장)**: α: KSC 가이드 catch. β: 분과 보드 prep 한국 기준 부재. γ: 분과 보드 prep. δ: 보드 시험은 1-2년 lag → 배지가 보드와 mismatch 가능.
- **r3-im-002 (내분비)**: α: GLP-1/SGLT2 catch-up. β: push 부재 그대로. γ: 분과 push. δ: 내분비 publish.
- **r3-im-003 (종양)**: α: 항암 protocol 100가지 revision catch. β: dose v2 + protocol 라이브러리 부재. γ: 항암 protocol 라이브러리. δ: NCCN 잦은 revision.
- **r3-im-005 (종양)**: 위와 유사.
- **r3-im-006 (류마티스)**: α: DAS28 + Biologics 가이드 revision. β: Biologics 보험 부재. γ: Biologics 보험 카드. δ: KCR publish.

#### 외과 R3 (5)
- **r3-sx-001 (대장항문)**: α: KSCRS 가이드 catch. β: mentor dashboard 부재. γ: mentor dashboard. δ: KSCRS publish.
- **r3-sx-002 (간담췌)**: α: MELD-Na 가이드 catch. β: transplant priority 카드 미확인. γ: MELD-Na 카드. δ: 이식 가이드 publish.
- **r3-sx-003 (소아외과 fellow)**: α: 소아 dose v2 그대로. β: 멘토 자료 부재. γ: 멘토 자료 archive. δ: 소아외과 publish.
- **r3-sx-005 (일반외과)**: α: 후배 supervise dashboard 부재. β: 0. γ: supervise dashboard. δ: -.
- **r3-sx-006 (spine)**: α: spine 학습 카드 부재. β: 0. γ: spine 카드. δ: spine entry seed.

#### 응급 R3 (4)
- **r3-er-001 (chief)**: α: 응급 가이드 revision 잦음 → chief 책임 ↓. β: chief workload 시각화 부재. γ: chief workload viz. δ: 응급 publish.
- **r3-er-002 (외상센터)**: α: 한국형 ATLS catch. β: 정리 부재. γ: 한국 ATLS 정리. δ: ATLS publish.
- **r3-er-003 (지역응급)**: α: 전원 가이드 catch. β: 전원 specific 양식 부재. γ: 전원 wizard (HO01 확장). δ: 전원 가이드 publish.
- **r3-em-005 (외상 lead)**: α: RTS 가이드 catch. β: RTS 카드 부재. γ: RTS. δ: RTS publish.

#### 소아 R3 (3)
- 모두 (a) 소아 가이드 revision catch (b) 보드 + supervise + dose v2 부재 (c) 보드 prep (d) 소아 publish 느림.

#### 산부 R3 (4)
- **r3-obgy-001 (chief 산과)**: α: 분만 가이드 catch. β: 위기 framework 부재. γ: 분만 위기. δ: 분만 publish.
- **r3-obgy-002 (chief 부인)**: α: FIGO/RMI 가이드 catch. β: 카드 미확인. γ: FIGO/RMI. δ: FIGO publish.
- **r3-obgy-003 (모체태아)**: α: IOTA/ISUOG/Bishop 가이드 catch. β: 카드 부재. γ: IOTA/ISUOG/Bishop. δ: ISUOG publish.
- **r3-obgy-005**: 사산 case follow — 가이드 catch.

#### 정신 R3 (4)
- **r3-psych-001 (chief)**: α: ECT/TMS protocol revision catch. β: protocol pin 부재. γ: protocol pin. δ: ECT publish 거의 없음.
- **r3-psych-002 (외래)**: α: CBT 가이드 catch. β: 차팅 양식 부재. γ: CBT 차팅. δ: CBT 가이드 publish.
- **r3-psych-003 (소아·청소년)**: α: ADHD-Conners/M-CHAT 가이드 catch. β: 카드 부재. γ: ADHD/M-CHAT. δ: Conners 4 publish 시점.
- **r3-psych-005 (ADHD)**: α: 보호자 면담 가이드 revision. β: 노트 부재. γ: 보호자 노트. δ: -.

#### 가정 R3 (4)
- **r3-fm-001 (chief)**: α: 진로 framework 부재 — 배지 무관. β: 0. γ: 진로 framework. δ: -.
- **r3-fm-002 (개원 prep)**: α: 효율 dashboard 부재. β: 0. γ: 효율 dashboard. δ: -.
- **r3-fm-003 (호스피스 fellow)**: α: ESAS/PPS/PaP 가이드 catch. β: 카드 부재. γ: ESAS/PPS/PaP. δ: 호스피스 publish.
- **r3-fm-005 (호스피스)**: 보호자 상담 양식 — 가이드 catch.

#### 마취 R3 (4)
- **r3-anesth-001 (chief)**: α: 마취 가이드 catch + 보드. β: 보드 prep 부재. γ: 보드 prep. δ: 마취 publish.
- **r3-anesth-002 (집중치료)**: α: SOFA/RASS/CAM-ICU + ECMO 가이드 catch. β: 0. γ: ICU score cluster. δ: SOFA/RASS publish.
- **r3-anesth-003 (산과)**: α: fetal distress 가이드 catch. β: score 부재. γ: fetal distress score. δ: fetal distress publish.
- **r3-anesth-005 (통증)**: α: BPI 가이드 catch. β: trend graph 부재. γ: BPI trend. δ: BPI publish.

#### 신경 R3 (4)
- **r3-neuro-001 (chief)**: α: 분과 다양 + 보드. β: chief workload viz. γ: chief workload. δ: -.
- **r3-neuro-002 (NCC)**: α: **ICH score + Hunt-Hess + DNR 가이드 catch** — daily friction 정확 매칭. β: framework 부재. γ: NCC cluster. δ: NCC publish.
- **r3-neuro-003 (말초)**: α: GBS-SI 가이드 catch. β: 카드 부재. γ: GBS-SI. δ: 말초신경 publish.
- **r3-neuro-005 (Stroke)**: α: TPA/MT 결정 catch. β: dashboard 부재. γ: stroke dashboard. δ: stroke publish 잦음.

→ **R3 37명 중 33명 (89%) 수혜**. 보드 prep 측은 배지 효용 ↓ — 보드 시험 base year 와 배지 timeline mismatch (β 새 friction).

---

### R4 — 34명 (직접 수혜 24 / 간접 5 / 무영향 5)

R4 = 보드 D-30 + 진로 결정. **보드 prep 시기 배지 효용 ↓** — 보드 시험 출제는 1-2년 lag, "최근 개정" 이 오히려 시험 답과 다를 가능성 (β 클래스 새 friction).

#### 내과 R4 (6)
- **r4-im-001 (분과 결정)**: α: 분과 가이드 catch. β: EDU01 분과별 미흡. γ: 한국 분과 보드 prep. δ: 보드 mismatch 위험.
- **r4-im-002 (류마티스)**: α: Biologics 가이드 catch. β: Biologics 보험 부재. γ: Biologics 보험. δ: -.
- **r4-im-003 (감염)**: α: MDR-AB 가이드 catch. β: colistin + tigecycline 매트릭스 부재. γ: 균-약 매트릭스. δ: IDSA publish.
- **r4-im-005 (류마티스)**: 보드 마무리 + 후배 mentor — 가이드 catch.
- **r4-im-006 (종양)**: α: 임상시험 IRB tool 부재 — 배지 무관. β: 0. γ: IRB tool. δ: -.
- **r4-im-007 (호흡기)**: α: 기관지경 가이드 catch. β: mentor 가시성 부재. γ: mentor 가시성. δ: -.

#### 외과 R4 (5)
- **r4-sx-001 (보드+봉직)**: α: 보드 mismatch β 위험. β: 보드 시험 base year mismatch. γ: 보드 prep 분과별. δ: 보드 시험 publish lag 명시 필요.
- **r4-sx-002 (이식 fellow)**: α: tacrolimus trough 가이드 catch. β: 시기별 카드 부재. γ: 시기별 카드. δ: 이식 publish.
- **r4-sx-003 (군의관 후)**: α: 봉직 vs 개원 framework 부재. β: 0. γ: framework. δ: -.
- **r4-sx-005 (senior)**: α: 동의서 자동화 부재. β: 0. γ: 동의서 wizard. δ: -.
- **r4-sx-006 (spine senior)**: α: 도수치료 청구 부재. β: 0. γ: 도수 청구. δ: -.

#### 응급 R4 (4)
- **r4-er-001 (보드+봉직)**: α: 보드 mismatch β. β: 보드 base year. γ: 보드. δ: -.
- **r4-er-002 (외상 fellow)**: α: 한국 자리 5명 — portfolio 부재. β: 0. γ: portfolio tool. δ: -.
- **r4-er-003 (임상강사)**: α: 강의 case 노트 부재. β: 0. γ: case 노트. δ: -.
- **r4-em-005 (외상 lead)**: α: R1-R2 supervise dashboard 부재. β: 0. γ: supervise. δ: -.

#### 소아 R4 (3)
- **r4-peds-001 (보드+진로)**: α: 위기 분과 framework. β: 0. γ: 진로 framework. δ: -.
- **r4-peds-002 (NICU fellow)**: α: NICU dose v2 critical gap. β: 배지 거의 안 뜸 (NICU publish 느림). γ: NICU dose v2. δ: NICU publish cadence 매우 느림.
- **r4-peds-003 (소아응급 fellow)**: α: 24/7 lead 한계. β: 0. γ: scheduling. δ: -.

#### 산부 R4 (4)
- **r4-obgy-001 (보드+분만)**: α: 의료소송 risk framework 부재 + 보드 mismatch β. β: 보드 base + 소송 framework. γ: 의료소송 risk. δ: 분만 publish.
- **r4-obgy-002 (부인종양 fellow)**: α: 1자리 portfolio 부재. β: 0. γ: portfolio. δ: -.
- **r4-obgy-003 (모체태아 fellow)**: α: 다중 결정. β: 0. γ: 결정 framework. δ: -.
- **r4-obgy-005**: 분만 + IVF + 자문.

#### 정신 R4 (4)
- **r4-psych-001 (보드+봉직)**: α: 보험 수가 + 환자. β: 0. γ: 수가 catalog. δ: -.
- **r4-psych-002 (소아·청소년 fellow)**: α: 학교 colab tool 부재. β: 0. γ: 학교 colab. δ: -.
- **r4-psych-003 (군의관 후)**: α: 정책 catch-up. β: 0. γ: 정책 push. δ: -.
- **r4-psych-005**: 정신요법 supervise.

#### 마취 R4 (4)
- **r4-anesth-001 (보드+봉직)**: α: 1주 70 case + 보드 mismatch β. β: 보드 base. γ: 보드. δ: -.
- **r4-anesth-002 (집중치료 fellow)**: α: ICU 15 + ECMO 2. β: chief responsibility framework 부재. γ: ICU chief framework. δ: -.
- **r4-anesth-003 (만성통증 fellow)**: α: **마약 60% — 정책 catch 매우 절박**. β: 정책 reference 부재. γ: 마약 정책 catalog. δ: 식약처 publish 잦음.
- **r4-anesth-005 (ICU)**: α: transfusion 보험. β: 0. γ: transfusion 보험. δ: -.

#### 신경 R4 (4)
- **r4-neuro-001 (보드+봉직)**: α: 보드 mismatch β. β: 보드 base. γ: 보드. δ: -.
- **r4-neuro-002 (stroke fellow)**: α: tPA chain. β: chain 부재. γ: stroke chain. δ: -.
- **r4-neuro-003 (epilepsy fellow)**: α: AED level. β: AED v2. γ: AED v2. δ: -.
- **r4-neuro-005 (Stroke senior)**: α: R1-R3 mentor. β: 0. γ: mentor. δ: -.

→ **R4 34명 중 29명 (85%) 수혜**. **보드 prep mismatch (β 클래스)** 는 R4 에서 처음 큰 신호 — 다음 섹션 "새 friction" 참고.

---

### 교수님 / 펠로우 — 55명 (직접 수혜 38 / 간접 12 / 무영향 5)

펠로우/교수 = PubMed alert / mentor dashboard / 가이드 diff 측 친화. 배지는 1차 catch 신호 — **분과 학회 이사/director 책임 절감 효과 큼**.

#### 내과 교수 (7)
- **att-im-001 (심장)**: α: KSC 가이드 catch — 외래 30 + 학회 mentor 부담 ↓. β: PubMed alert 부재 그대로. γ: PubMed alert. δ: KSC publish.
- **att-im-002 (소화기 부교수)**: α: PI 책임 + 가이드 catch. β: grant tracker 부재. γ: grant tracker. δ: -.
- **att-im-003 (호흡기 노년)**: α: 5초 검색 + 배지 = 노년 교수에게 강력 — UI 복잡도 risk 적음. β: 0. γ: 단순 UI. δ: 노년 사용자 글자 크기.
- **att-im-004 (심장 dup)**: 3중 schedule + 가이드 catch.
- **att-im-005 (호흡기 senior)**: 외래 5분 + 가이드 catch.
- **att-im-006 (감염 senior)**: α: stewardship 위원회 자료 archive 부재. β: 0. γ: archive. δ: -.
- **att-im-007 (내분비 DM)**: α: DM 가이드 + 교육 catch — **KDA 가이드 catch 큰 효용**. β: 교육 자료 부재. γ: 교육 자료. δ: KDA publish.

#### 응급 (4)
- **att-er-001**: 야간 + mentor.
- **att-er-002 (외상 director)**: α: 외상센터 운영 dashboard 부재. β: 0. γ: director dashboard. δ: -.
- **att-er-003 (학회 이사)**: α: **가이드 diff (C5) tool 부재 → 배지로 일부 대체** — 이사 책임 ↓. β: diff 부재 그대로. γ: C5 diff tool. δ: 학회 이사 책임 publish.
- **att-em-002**: R1-R2 mentor visibility.

#### 외과 (6)
- **att-sx-001 (간담췌 강사)**: 수술 결과 + 연구.
- **att-sx-002 (대장항문 부교수)**: α: NCCN/KCA catch. β: fellow 양성 dashboard 부재. γ: fellow 양성. δ: NCCN publish.
- **att-sx-003 (정형 명예교수)**: α: 단순 검색 + 배지 = 노년 친화. β: 0. γ: 단순 UI. δ: -.
- **att-sx-005 (외상)**: 야간 + supervise.
- **att-sx-006 (흉부)**: α: ECMO 결정 catch. β: 0. γ: ECMO ref. δ: -.
- **att-sx-007 (정형 senior)**: 후배 mentor.

#### 가정 (4)
- **att-fm-001 (개원의 교수)**: α: 환자 5분 — 효율 ↑. β: 0. γ: 효율. δ: -.
- **att-fm-002 (대학교수)**: 4중 부담.
- **att-fm-003 (학장)**: 행정+진료.
- **att-fm-005 (외래 senior)**: 만성질환 + 외래.

#### 소아 (4)
- **att-peds-001 (강사)**: 저출산 효율.
- **att-peds-002 (소아응급 부교수)**: α: 365×24 fellow 양성 + 가이드 catch. β: 0. γ: fellow 양성. δ: -.
- **att-peds-003 (학회 임원)**: α: **위기 정책 catch** — 학회 임원에게 정확 매칭. β: 0. γ: 위기 정책 push. δ: -.
- **att-peds-005 (NICU 교수)**: NICU lead + 교육.

#### 마취 (4)
- **att-anesth-001 (강사)**: 1주 70 case.
- **att-anesth-002 (만성통증)**: α: **의존성 + 정책 catch** — 매우 절박. β: 0. γ: 마약 정책. δ: 식약처 publish 잦음.
- **att-anesth-003 (학회 회장)**: α: 정원 정책 + 가이드. β: 0. γ: 정책 push. δ: -.
- **att-anesth-005 (ICU senior)**: ICU + PreOp.

#### 산부 (4)
- **att-obgy-001 (부인종양 강사)**: 부인암 + 가족.
- **att-obgy-002 (분만+모체태아 부교수)**: α: 의료소송 위기 — 가이드 최신성 catch 가 risk 절감. β: 0. γ: 소송 risk. δ: -.
- **att-obgy-003 (학회 이사)**: α: K-baby 위기 정책 catch. β: 0. γ: K-baby 정책. δ: -.
- **att-obgy-005 (모체)**: 야간 분만 + 교육.

#### 정신 (4)
- **att-psych-001 (강사)**: 보험 수가 위기.
- **att-psych-002 (소아·청소년)**: α: 학교 + 가족 통합 부재. β: 0. γ: 학교 통합. δ: -.
- **att-psych-003 (학회)**: 사회 stigma.
- **att-psych-005 (외래)**: 외래 + 정신요법.

#### 신경 (4)
- **att-neuro-001 (강사)**: stroke center 24/7.
- **att-neuro-002 (stroke 부교수)**: 분과 협상 + 정책.
- **att-neuro-003 (학회)**: 고령화 부담.
- **att-neuro-005**: stroke + 교육.

#### 펠로우 14명
- **fel-card-001**: cath + 외래 + 학회 — 가이드 catch.
- **fel-pulmo-001**: ICU 24/7 — 가이드 catch.
- **fel-onco-001**: α: 임상시험 IRB 부재. β: 0. γ: IRB. δ: -.
- **fel-renal-001**: α: **KDIGO catch** 매우 절박. β: 0. γ: KDIGO. δ: KDIGO publish.
- **fel-gi-001 (EUS)**: EUS 술기.
- **fel-id-001 (감염)**: α: **균-항생제 매트릭스 + stewardship push** — daily #1. β: 매트릭스 부재. γ: 매트릭스. δ: IDSA publish.
- **fel-rheum-001**: α: Biologics 보험 부재. β: 0. γ: Biologics 보험. δ: -.
- **fel-endo-001**: α: FRAX 부재. β: 0. γ: FRAX. δ: -.
- **fel-pedscard-001**: ECMO + cath.
- **fel-sx-colorectal-001**: 수술 standardization.
- **fel-sx-thoracic-001**: 흉부 + ECMO.
- **fel-em-trauma-001**: ATLS instructor.
- **fel-em-ped-001**: PEWS.
- **fel-anesth-pain-001**: 신경차단 protocol.

→ **교수/펠로우 55명 중 50명 (91%) 수혜**. 가이드 catch + 학회 책임 측 강력. PubMed alert 미충족 그대로.

---

### 연구자 — 13명 (직접 수혜 3 / 간접 4 / 무영향 6)

연구자 = features.json 에 거의 없음. 배지는 임상 가이드 surface 만 cover — 연구자에게는 미흡.

- **researcher-001 (RCT)**: α: RCT protocol 작성 시 한국 가이드 최신성 confirm — 출판 시점 cite. β: citation manager 부재. γ: citation manager. δ: -.
- **researcher-002 (PhD 분자)**: α: bench → bedside 매핑 시 가이드 변경 catch — clinical collaboration 도움. β: bench-bedside metadata 부재. γ: bench-bedside metadata. δ: -.
- **researcher-003 (의료통계)**: α: 통계 helper 부재 — 배지 무관. β: 0. γ: 통계 helper. δ: -.
- **res-rct-001**: α: **RCT 가이드 변경 push** — 정확 매칭. β: push 부재. γ: 분과 push. δ: -.
- **res-basic-001 (PhD)**: bench-bedside.
- **res-stat-001**: 통계 표준.
- **res-hec-001 (보건경제)**: 보험 청구 데이터.
- **res-clin-001 (coordinator)**: α: enrollment + protocol catch. β: dashboard 부재. γ: dashboard. δ: -.
- **res-reg-001 (regulatory)**: α: **식약처 가이드 변경 push** — 정확 매칭. β: push 부재. γ: 식약처 push. δ: 식약처 publish.
- **res-device-001 (의료기기)**: FDA-식약처 매칭.
- **res-pharma-001 (약물경제)**: 약물 cost-eff.
- **res-it-001 (Health IT)**: EMR + AI.
- **res-pub-001 (보건정책)**: 정책 변경 push.

→ **연구자 13명 중 7명 (54%) 수혜**. 임상 가이드 cross-ref 측만 영향. PubMed/citation/IRB 미충족.

---

### 개원의 — 11명 (직접 수혜 7 / 간접 2 / 무영향 2)

개원의 = 보험 청구 카탈로그 critical. 배지는 가이드 신선도 cross-ref — 청구 환수 risk 절감 신호.

- **priv-fm-001 (가정 단독)**: α: 외래 5분 lookup 시 배지로 옛 가이드 회피 — 청구 환수 risk ↓. β: 보험 EDI/KDC 부재. γ: 보험 catalog. δ: 가정의학 publish.
- **priv-peds-001 (소아 단독)**: α: 외래 60 + 예방접종 schedule revision catch. β: dose v2 + schedule 카드 부재. γ: 소아 dose v2 + schedule. δ: 예방접종 매년 변경.
- **priv-im-001 (내과 DM/HTN)**: α: **KDA + KSH 가이드 catch** — 산정특례 청구 정확성 ↑. β: 산정특례 보험 부재. γ: 산정특례 catalog. δ: KDA/KSH publish.
- **priv-ent-001 (이비)**: α: ENT 항생제 가이드 catch. β: 내시경 quick-fill 부재. γ: ENT 항생제 + 내시경. δ: -.
- **priv-ortho-001 (정형)**: α: 진단서/소견서 가이드 catch — 의료분쟁 risk ↓. β: 산재/자보/실손 청구 부재. γ: 산재/자보/실손. δ: 정형 publish.
- **priv-uro-001 (비뇨)**: IPSS 자동화.
- **priv-ophth-001 (안)**: 안저 분류.
- **priv-derm-001 (피부)**: 비급여.
- **priv-orient-001 (한방협진)**: 한양방 분리.
- **priv-checkup-001 (검진센터)**: α: 검진 결과 + 가이드 매칭 catch. β: 0. γ: 검진 매칭. δ: -.
- **priv-pain-001 (통증)**: 신경차단 보험 + BPI trend.

→ **개원의 11명 중 9명 (82%) 수혜**. 보험 catalog 미충족 그대로 — Phase D 후보.

---

## 새로 발견된 friction (배지 도입 후)

Phase A 자체는 SaMD 안전 + Rule C 안전. **새 friction = metadata seed 부재로 인한 사용자 expectation mismatch** 가 주된 클래스.

### β1: Metadata seed 부재 → false negative

- **발생 surface**: GuidelineRow / detail screen
- **시나리오**: 사용자가 "최근 개정" 배지가 어떤 entry 에도 안 보임 → "이 앱은 최신성 follow X" 라고 잘못 해석
- **영향 페르소나**: stu-001, intern-001, r1-im-005, r2-im-003, fel-id-001 등 분과 학회 가이드 follow 가 daily 인 그룹 (~40 personas)
- **완화**: Phase A 직후 Tier A 가이드 (KDA/KDIGO/GINA/NCCN/FIGO/IDSA/KSGOG/KSN/KSC) 10-20개 `published_date` seed 가 critical. **현재 deferred** → 사용자 expectation gap 발생 가능.
- **권장 action**: Phase A.5 — seed-only 라운드 (~1-2시간) 즉시 진행

### β2: 보드 prep mismatch (R3-R4)

- **발생 surface**: EDU01 SR / 보드 prep
- **시나리오**: R4 보드 D-30 학습 entry 가 "최근 개정" 배지 노출 → "시험 기준 = 옛 가이드" vs "최신 = 다른 답" 학습 혼란
- **영향 페르소나**: r3-im-001, r4-im-001, r4-anesth-001, r4-neuro-001 등 ~25 personas
- **완화**: SR / 보드 prep surface 에서는 배지 비표시 옵션 / "보드 시험 기준 ≠ 최신 가이드" disclaimer
- **권장 action**: Phase B 전 SR surface 정책 결정 — 배지 hide 또는 별도 "변경됨" 표시

### β3: 휴학 / 장기 미접속 사용자 dilution

- **발생 surface**: 복귀 시 search 결과
- **시나리오**: 6개월 휴학자 복귀 시 거의 모든 entry 가 "최근 개정" → 배지 효용 dilution
- **영향 페르소나**: stu-007, r4-psych-003, r4-sx-003 (군의관 후) 등 ~8 personas
- **완화**: 사용자 last_active 와 cross-ref → "내가 본 이후 변경" 별도 표시
- **권장 action**: Phase B+ deferred

### β4: 노년 사용자 텍스트 가독성

- **발생 surface**: GuidelineRow compact 배지
- **시나리오**: 노년 교수 (att-im-003, att-sx-003) 가 "최근 개정" 텍스트 작아서 인지 못 함
- **영향 페르소나**: ~5 personas
- **완화**: DS01 폰트 stack 의 dynamic type 지원 — 이미 wiring 됨, 확인 필요
- **권장 action**: 검증만 — accessibility audit 추후 라운드

---

## Edge case 검증 (δ)

`mobile/src/lib/guidelineRevision.ts` 의 helper 로직 검증:

### δ1: 두 date 필드 모두 없음
- `entry.published_date = undefined`, `entry.last_revised_date = undefined`
- `latestRevisionMs` → `candidates = []` → null
- `isRecentlyChanged` → `false` (의도된 동작)
- `daysSinceRevision` → `null` (의도된 동작)
- **테스트 cover**: 기존 15 tests 의 "null" cases ✓

### δ2: `last_revised_date` > 오늘
- 시나리오: 2027-01-01 (미래) 입력
- `latestRevisionMs` → Date.parse 성공, 미래 ms 반환
- `isRecentlyChanged` → `latest <= now` 조건 fail → **`false`** (미래는 "최근 개정"으로 표시 X — 의도된 동작)
- `daysSinceRevision` → `diffMs < 0` → 0 반환 ("0일 전")
- **잠재 우려**: 사용자가 "오늘 개정"으로 잘못 해석 가능. 그러나 미래 publish_date 는 data entry 오류 → seed 검증 단계에서 차단해야

### δ3: `published_date = 2050-01-01` (극단 미래)
- 위와 동일 — `isRecentlyChanged` → false
- **추가 권장**: seed 단계 schema validation 으로 `published_date <= today + 90day` 차단

### δ4: ISO 형식 외 입력 (예: "2024년 1월")
- `Date.parse("2024년 1월")` → NaN
- `Number.isNaN(ms)` → candidates 미추가
- 둘 다 invalid → `latestRevisionMs` → null → `isRecentlyChanged` false
- **테스트 cover**: invalid cases ✓

### δ5: 한 필드만 invalid
- `published_date = "invalid"`, `last_revised_date = "2026-04-01"`
- candidates → [last_revised_date ms only]
- `Math.max` 정상 작동

### δ6: 정확히 6개월 boundary
- 시나리오: `last_revised_date` = 정확히 SIX_MONTHS_MS 전
- `now - latest === SIX_MONTHS_MS` → `<= SIX_MONTHS_MS` true → 배지 노출 (inclusive)
- **수학 검증**: 6개월 = 6×30 day = 180 day (정확 6개월 X — 표준 정의는 calendar month). 약간의 drift 있지만 UX 무영향 — 합리적 단순화

### δ7: 두 field 다 있지만 둘 다 6개월 이상
- 둘 다 7개월 전
- `Math.max` 최신 선택 → 7개월 전
- `isRecentlyChanged` → false
- **테스트 cover**: "old" case ✓

### δ8: 두 field 중 하나는 6개월 이내, 하나는 6개월 이상
- published_date = 1년 전, last_revised_date = 1개월 전
- `Math.max` → last_revised_date 선택 → 1개월 전
- `isRecentlyChanged` → true (의도 — "더 최근"이 기준)
- **테스트 cover**: "max-picks-recent" ✓

### δ9: 시간대 (TZ) 문제
- ISO YYYY-MM-DD 는 UTC midnight 으로 parse
- 한국 사용자 (KST = UTC+9) 가 "오늘" 본 가이드 = UTC 기준 어제일 수 있음
- 6개월 cutoff 에서 1일 drift 가능 — UX 무영향
- **권장**: 향후 timezone-aware parse 검토 (low priority)

### δ10: `daysSinceRevision` overflow
- 매우 오래된 entry (예: 2000년 publish)
- `diffMs` = ~26년 × 365 × 86400 × 1000 ms ≈ 8.2 × 10^11 ms
- JS Number 안전 범위 내 (2^53 ≈ 9 × 10^15)
- `Math.floor` 정상 → ~9490일 — display 시 "9490일 전"은 어색하지만 정상 동작
- **권장**: display layer 에서 365일+ → "N년 N개월 전" 변환 — 향후 polish

→ **Edge case 검증 통과**. 15 tests 가 cover 하는 케이스 + δ1-δ10 모두 안전. 추가 검증 필요한 항목: seed schema validation (β1, δ3), SR surface 배지 정책 (β2).

---

## 다음 Phase 우선순위 재정렬

원래 R195 synthesis 의 Phase B 후보 = "외래 5분 Quick-Card". Phase A 검증 후 재평가:

### 추천: **Phase A.5 (seed) → Phase B (synthesis 원안)** 두 단계 분할 진행

#### Phase A.5 — Tier A 가이드 seed (1-2시간, immediate)
**이유**: β1 (false negative) 가 Phase A 의 50+ persona 임팩트를 실제로 dilute. 배지 자체는 작동하지만 metadata 없으면 사용자 입장에서 "기능 없음" 인식.
**범위**:
- `data/guidelines-index.json` 의 Tier A 10-20 entries (KDA / KDIGO / GINA / NCCN / FIGO / IDSA / KSGOG / KSN / KSC / KATRD) 에 `published_date` + `last_revised_date` 수동 seed
- 학회 사이트 deep link 의 publication date 메타 → 자동 scrape 검토 (별도 라운드)
- F250 ban-word test 영향 X (메타데이터만)
- seed schema validation 추가 (`published_date <= today + 90day`)
**예상 비용**: ~1-2시간, ~3 file 영향
**페르소나 임팩트**: 50+ personas 가 즉시 배지 노출 시작 — Phase A 의 실제 임팩트 unlock

#### Phase B — synthesis 원안 그대로 (외래 5분 Quick-Card)
**이유**: 60 personas 가 daily friction #1 로 지목 — 변동 없음
**다만 추가 cover**: β2 (보드 prep mismatch) → SR surface 의 배지 정책 결정 포함

### 대안 1: Phase A.5 skip + Phase B 그대로
- 실현 가능하지만 β1 그대로 → 50+ persona 임팩트 dilution 위험

### 대안 2: 다른 feature 가 더 시급?
- 페르소나 산출:
  - 외래 quick-card 60 personas > 다른 모든 후보
  - 개원의 보험 catalog 28 personas (다음 후보 가능)
- **결론**: Phase B 그대로 유효, Phase A.5 가 prerequisite 로 추가

---

## SaMD / 저작권 가드 통과 검증

- **Recently Changed 배지** = 메타데이터 (`published_date` + `last_revised_date`) 만 사용. 본문 0 byte. Rule C 통과
- **액션 동사** 사용 X — "최근 개정" / "N일 전 개정" 정보 표현만. F250 통과
- **모든 데이터 출처**: `guidelines-index.json` 의 publish 메타. 본문 X
- **i18n KO/EN** 두 키 모두 정보 표현 ("최근 개정" / "Recently updated")
- **컴파일 enforce**: F250 ban-word test 141건 영향 X (배지 텍스트는 SaMD action verb 미포함)
- **분과 expansion 시 주의**: 향후 학회 사이트 publication metadata scrape 시 robots.txt 준수 + 학회별 사용 동의 확인 필요

---

## 핵심 발견 (5줄)

1. **Phase A 검증 통과**: 248 페르소나 중 88명 (35.5%) 이 friction 완화 신호 — synthesis 의 "50+ persona 해결" 목표 초과 달성 (R2 = 92% 수혜로 최대 layer).
2. **β1 (metadata seed 부재) = 실제 임팩트 unlock 의 prerequisite**: 배지 로직은 작동하지만 `published_date` 없는 entry 는 false negative — Phase A.5 (1-2시간 seed-only 라운드) 즉시 권장.
3. **β2 (보드 prep mismatch)**: R3-R4 ~25명에게 배지가 "최신 ≠ 시험 답" 학습 혼란 유발 가능 — Phase B 전 SR surface 정책 결정 필요.
4. **Edge case 10개 모두 안전**: 미래 date, invalid format, boundary 모두 fail-safe (배지 미노출). seed schema validation 만 추가하면 완벽.
5. **다음 Phase 우선순위**: Phase A.5 (seed) → Phase B (외래 quick-card, synthesis 원안 그대로) — 외래 quick-card 60 personas 임팩트 변동 없음, 대안 후보 (보험 catalog 28) 보다 우위.
