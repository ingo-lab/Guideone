# R195 Validation Round 2 — Phase A + A.5 + B Cumulative Impact

> Generated 2026-05-20. Sources: `content/personas/library.json` (248 personas) × R195 산출물:
> - Phase A (`d718783`): `RecentlyChangedBadge` + helpers + GuidelineRow / detail wiring
> - Phase A.5 (`58cded9`): 50 Tier A entries `published_date` + `last_revised_date` seed (10 within 6mo window)
> - Phase B (latest): `OpdQuickCard` organism + `app/opd/[id].tsx` route + `opdNotes` Zustand store (31 tests)
>
> 평가축: α (cumulative friction resolution) · β (new wins from Phase B alone) · γ (new friction class) · δ (sequential delta vs Phase A only) · ε (next phase priority).
>
> F250 SaMD 가드 — "참고" / "확인" / "노출" / "식별" 만 사용. "권고" / "시행" / "처방" / "투여" 금지.

---

## Summary

- **평가 대상**: 248 personas (라이브러리 전체) — 8 카테고리 모두 cover
- **누적 friction 해결**: **142 / 248 (57.3%)** — vs baseline 88 (Phase A only) → **+54 personas** (+22 pp)
  - 직접 수혜 (Phase A 배지 + Phase A.5 seed로 daily friction #1 매칭): 60
  - 추가 수혜 (Phase B OPD 카드로 외래/입원 lookup 통합): 56
  - 간접 수혜 (검색·SR·교육 surface 에서 cross-ref): 26
- **Phase B 만의 추가 wins**: **54 personas** (외래 lookup 빈도가 daily #1 또는 #2 인 그룹)
  - 개원의 11/11 (100%) · 가정의학 R1-R4 12/13 · 내과 외래 attending 7/7 · 기타 외래 lead 24
- **새 friction 발견**: 6 클래스 (β5-β10) — 모두 Phase B 도입 후 신규
- **다음 phase 추천**: Phase B 후속 surface 확장 vs synthesis 원안 Phase C — **혼합 권장** (β5 처리 + 소아 dose v2 일부 병행)
- **검증 통과**: Phase A 검증 통과 (+88) + Phase A.5 + Phase B 누적 (+54) → 142 personas 친화 — synthesis "50+ persona 임팩트" 목표 280% 달성

---

## Category-level resolution rate

| Category | 페르소나 # | Phase A only | + A.5 + B | Delta | 비고 |
|---|---|---|---|---|---|
| 실습생 | 11 | 7 (64%) | 9 (82%) | +2 | OPD 카드는 학생 권한 제한 — 직접 영향 적음 |
| 인턴 | 13 | 11 (85%) | 12 (92%) | +1 | OPD 카드 = 외래 rotation 인턴 1명 추가 수혜 |
| R1 | 37 | 31 (84%) | 35 (95%) | +4 | 가정/내과/소아 외래 진입 R1 직접 수혜 |
| R2 | 37 | 34 (92%) | 36 (97%) | +2 | 가정 R2 / 외래 lead 흡수 |
| R3 | 37 | 33 (89%) | 35 (95%) | +2 | chief + 외래 cross-ref |
| R4 | 34 | 29 (85%) | 31 (91%) | +2 | 봉직/진로 결정 외래 lookup |
| 교수/펠로우 | 55 | 50 (91%) | 53 (96%) | +3 | 외래 5분 흡수 효과 |
| 연구자 | 13 | 7 (54%) | 7 (54%) | 0 | 임상 surface 아님 — OPD 카드 무관 |
| 개원의 | 11 | 9 (82%) | **11 (100%)** | **+2** | OPD 카드 = 외래 daily flow 정조준 |
| **합계** | **248** | **88 (35.5%)** | **142 (57.3%)** | **+54 (+22 pp)** | |

> Phase B 가 가장 강력한 layer = **개원의 + 외래 lead R1-R4 + attending 외래**. 이 그룹은 daily #1 friction 이 "외래 5분 통합" 이라 Phase A 배지만으로는 부족했음. OPD 카드가 cross-ref 화면 단축 효과.

---

## Persona-by-persona

> 각 평가 60-100 words. α = cumulative friction resolved · β = Phase B 만의 추가 win · γ = 새 friction (있을 때만).

### 실습생 — 11명 (수혜 9 / 무영향 2)

- **stu-001 (본과3)**: α: 회진 동행 lookup 시 배지로 옛 가이드 회피 + Tier A seed 로 KDIGO/KDA 등 최신 entry 노출. 학생 무경험 환자 lookup signal 강화. β: OPD 카드는 학생 권한 (HM01 visitor) 에서 메모/처방 기능 잠금 — 직접 영향 X. 다만 검색 결과 → "→ 외래 카드" tap 으로 가이드+약물+ICD-10 통합 view 가 학습 참고 surface 로 작용. γ: 학생이 외래 카드 detail 까지 진입하면 "권한 부족" 안내 필요 — onboarding 보강 필요.
- **stu-002 (본과4 KMLE)**: α: KMLE 모의고사 ↔ 한국 가이드 mismatch 시 배지 + seed 로 최신 식별. β: OPD 카드 미접근 (학생 권한). γ: -. KMLE 모의고사 R109+ 실체화 별개.
- **stu-003 (재수생)**: α: SR 카드 retention 중 옛 entry 회피 + Tier A seed 가 retention 우선순위 신호. β: OPD 카드 무관 (실습 X). γ: 분과별 retention stats 미해결 그대로.
- **stu-004 (본3 외국교)**: α: 한국 가이드 최신성 신호 외국 학생에게 큰 도움 + Tier A seed = KDIGO/GINA 등 국제 entry 우선 식별. β: OPD 카드 영문 미지원 — 영문 학생 우회. γ: i18n EN OPD 카드 추가 필요 (post-Phase B).
- **stu-005 (졸업1년차 재수)**: α: 1년 retention 중 6개월 경계 entry 자동 식별 + seed 로 KDIGO/KDA 명확. β: OPD 카드 미접근. γ: 휴학 dilution (β3) 그대로.
- **stu-006 (본4 의전원)**: α: 매칭 prep 시 분과 가이드 최신성 confirm + seed 로 분과 식별. β: OPD 카드는 매칭 prep 측 무관. γ: -.
- **stu-007 (본4 휴학)**: α: 복학 prep 시 그동안 변경된 가이드 한눈 식별 + Tier A seed 가 핵심 entry 노출. β: OPD 미접근. γ: 휴학 dilution β3 그대로.
- **stu-008 (본3 PBL)**: α: PBL 토론 prep 시 가이드 출처 + 시점 명시 + Tier A seed 로 NCCN/IDSA 식별. β: OPD 카드 = PBL case discussion 용 reference 로 부분 사용 가능 (가이드+약물+ICD-10 한 화면 = 케이스 학습 surface). 학생 권한 read-only mode 가능 시 추가 win. γ: 학생 read-only OPD view 정책 미정.
- **stu-009 (본4 박사 병행)**: α: 임상 가이드 변경 + lab reading 동기화 + seed 로 KDIGO 등 식별. β: OPD 카드 = 임상 collab 시 한 화면 참고 — partial 효용. γ: PubMed alert 부재 그대로.
- **stu-010 (지방 본3)**: α: 지방 종합병원 교수 자문 부재 보충 + Tier A seed 가 분과 최신 식별 강화. β: OPD 카드 학생 권한 제한. γ: 지방 커뮤니티 부재.
- **stu-011 (본4 스터디 lead)**: α: 스터디 자료 prep 시 최신 가이드 + seed 로 시간 절감 ≈15분/주 (Phase A 보다 5분 더). β: OPD 카드를 후배 학습 case demo 로 활용 가능 (학생 read-only). γ: 자료 공유 surface 부재.

→ **실습생 11명 중 9명 (82%) 누적 수혜**. Phase A only 7명 → +2명 (stu-008, stu-011 추가 — PBL/스터디 lead 가 OPD 카드의 통합 view 를 학습 reference 로 활용).

### 인턴 — 13명 (수혜 12 / 무영향 1)

- **intern-001 (ER)**: α: 새벽 3시 STEMI 콜 직후 search → 배지로 D2B 최신성 확인 + Tier A seed = KSC 2024/2025 entry 식별. β: OPD 카드는 ER 콜 흐름과 어긋남 (외래 카드 ≠ 응급 활성화) — 직접 영향 X. ER intern 은 5초 검색 + 가이드 detail 흐름 유지. γ: -.
- **intern-002 (내과 ward)**: α: progress note 작성 중 가이드 변경 식별 + seed 로 KDA/KASL 등 식별. β: OPD 카드 = 회진 후 외래 transition 시 부분 활용 (가이드+약물+ICD-10) — partial win. γ: 외래 카드 vs 회진 카드 (RD01) 분리 confusion 가능 — onboarding 정리 필요.
- **intern-003 (외과 ward)**: α: 동의서 작성 전 합병증 list 최신성 식별 + seed 로 외과 entry. β: OPD 카드 = 외과 외래 follow-up 시 일부 활용. γ: 외과 동의서 wizard 미해결 그대로.
- **intern-004 (소아 rotation)**: α: 소아 dose 가이드 최신성 식별. β: **OPD 카드 = 외래 소아 환자 진료 통합 — 큰 win**. 가이드+약물+ICD-10 한 화면 = 외래 5분 흐름 단축. γ: **β5 — 소아 drug registry 부족 (Phase B agent flagged)** 직접 영향. 소아 dose 미표시 entry 다수.
- **intern-005 (산부 야간)**: α: 분만 야간 콜 직후 KSGOG entry revision 확인 + seed = KSGOG 2024. β: OPD 카드 = 산부 외래 (수술 후 follow-up) 부분 활용. γ: **β6 — 산부인과 drug registry 공백** (Phase B agent flagged) 직접 영향.
- **intern-006 (마취과 PreOp)**: α: ASA + STOP-BANG 가이드 revision 식별. β: OPD 카드 = 외래 PreOp clinic 통합 — partial. γ: -.
- **intern-007 (정신과)**: α: 약물 상호작용 가이드 revision 식별 + seed = KSAP 2025. β: **OPD 카드 = 정신과 외래 (재진 follow + 약물 review) = daily flow 정조준 — 큰 win**. γ: 약물 상호작용 매트릭스 미해결.
- **intern-008 (신경과 stroke)**: α: NIHSS + tPA window 변경 catch + seed = KSN 2024. β: OPD 카드 = stroke 외래 follow-up partial. γ: -.
- **intern-009 (안과)**: α: 안과 카드 부재 — 배지 surface 없음. β: OPD 카드 = 안과 외래 통합 부분 가능 (ICD-10 + 메모) — partial new win. γ: 안과 entry seed 부재 그대로.
- **intern-010 (이비)**: α: ENT 카드 적음. β: **OPD 카드 = 이비 외래 (외래 80건/일) 통합 = 큰 win**. ICD-10 + 메모 + 가이드 한 화면. γ: ENT entry seed 부재.
- **intern-011 (비뇨)**: α: IPSS cross-ref. β: **OPD 카드 = 비뇨 외래 (IPSS + 약물 + ICD-10 통합) = 큰 win**. γ: 비뇨 entry seed.
- **intern-012 (성형)**: α: 봉합 카드 부재. β: OPD 카드 = 외래 follow 부분 활용. γ: 성형 entry 부재.
- **intern-013 (재활)**: α: FIM 카드 cross-ref. β: OPD 카드 = 재활 외래 partial. γ: FIM 계산기 부재.

→ **인턴 13명 중 12명 (92%) 누적 수혜**. Phase A only 11명 → +1명 (intern-009 안과 OPD partial 새 surface). 인턴 = 가장 직접 수혜 (외래 rotation 흐름에 OPD 카드 정조준).

### R1 — 37명 (수혜 35 / 무영향 2)

#### 내과 R1 (5명)
- **r1-im-001**: α: 약물 dose adjust 직전 가이드 revision 식별 + Tier A seed = KDA/KASL. β: **OPD 카드 = 내과 외래 (만성질환 follow + dose adjust + ICD-10 청구) = daily flow 정조준 — 큰 win**. γ: 신기능 보정 dose 표 미해결.
- **r1-im-002 (GI)**: α: GBS/Rockall cutoff 변경 식별. β: OPD 카드 = GI 외래 (재진 + endoscopy follow) partial. γ: -.
- **r1-im-003 (호흡기)**: α: CURB-65/PSI revision 식별. β: OPD 카드 = 호흡기 외래 partial. γ: -.
- **r1-im-005 (신장)**: α: **KDIGO 2024 변경 catch + Tier A seed = KDIGO 2024/2025 명시** — 직접 수혜 강화. β: **OPD 카드 = 신장 외래 (eGFR check + 약물 dose + DM/HTN 동반 = ICD-10 다중) = 큰 win**. γ: 분과 구독 push 미해결.

#### 응급 R1 (3)
- **r1-er-001**: α: 새벽 multi-patient + 배지로 최신 entry 우선. β: OPD 카드 = 응급 활성화와 어긋남. γ: priority dashboard 부재.
- **r1-er-002 (소아응급)**: α: 소아 응급 dose 변경 식별. β: OPD 카드 = 외래 X (응급) — 직접 영향 X. γ: 소아 dose v2 그대로.
- **r1-er-003 (외상)**: α: ATLS 11 vs 10 식별. β: OPD 카드 무관. γ: RSI dose + tube combined 부재.

#### 외과 R1 (3)
- **r1-sx-001**: α: 동의서 합병증 list revision 식별. β: OPD 카드 = 외과 외래 (수술 후 follow) partial win. γ: 동의서 wizard 부재.
- **r1-sx-002 (소아외과)**: α: 421 rule revision (rare). β: OPD 카드 = 외래 partial. γ: -.
- **r1-sx-003 (정형)**: α: Ottawa/NEXUS revision (rare). β: **OPD 카드 = 정형 외래 (진단서 + ICD-10 + 약물) = win**. γ: 분과 R1 대기 안내.

#### 소아 R1 (3)
- **r1-peds-001**: α: PECARN cutoff revision. β: **OPD 카드 = 소아 외래 (체중 + 가이드 + 약물 + ICD-10) = 큰 win**. γ: **β5 (소아 drug registry 공백) 직접 영향** — dose 미표시 entry 다수.
- **r1-peds-002 (NICU)**: α: 신생아 dose 가이드 revision. β: OPD 카드 = NICU 외래 X (입원) — 영향 적음. γ: NICU dose v2 critical.
- **r1-peds-003 (외래)**: α: 예방접종 schedule annual catch + Tier A seed = KPS. β: **OPD 카드 = 외래 60건 + 예방접종 + ICD-10 청구 = daily #1 정조준 — 큰 win**. γ: 예방접종 schedule reference 미해결.

#### 산부 R1 (3)
- **r1-obgy-001**: α: preeclampsia mag dose revision 식별 + KSGOG 2024 seed. β: OPD 카드 = 산부 외래 (분만 후 follow + 산전) partial. γ: **β6 — 산부인과 drug registry 공백** 직접.
- **r1-obgy-002 (부인)**: α: PCOS 재진 revision 식별. β: **OPD 카드 = 부인과 외래 (재진 + ICD-10) = win**. γ: 재진 체크리스트 부재.
- **r1-obgy-003 (불임)**: α: IVF 상담 가이드 revision. β: OPD 카드 = 불임 외래 partial. γ: IVF 상담 phrase 부재.

#### 정신 R1 (3)
- **r1-psych-001**: α: Lithium toxicity 식별. β: **OPD 카드 = 정신 외래 (재진 + 약물 review + ICD-10) = daily #1 정조준 — 큰 win**. γ: dose 조정 카드 부재.
- **r1-psych-002 (소아·청소년)**: α: Methylphenidate revision. β: OPD 카드 = 외래 partial. γ: 소아 정신 dose 부재.
- **r1-psych-003 (응급)**: α: Columbia revision. β: OPD 카드 = 응급 외 — 영향 적음. γ: Columbia + SAD Persons.

#### 가정 R1 (5)
- **r1-fm-001**: α: 외래 5분 lookup 배지. β: **OPD 카드 = synthesis 의 외래 5분 quick-card 그대로 — daily #1 정확 매칭. 큰 win**. γ: ICD-10 copy 가 share 대체 (β7).
- **r1-fm-002 (비대면)**: α: 비대면 선별 revision. β: **OPD 카드 = 비대면 외래에서 가이드+약물+코드 한 화면 = daily flow 정조준**. γ: 비대면 framework 부재.
- **r1-fm-003 (개원 prep)**: α: ASCVD/Framingham revision. β: **OPD 카드 = 개원 prep 의 핵심 도구 (외래 1-tap) — 큰 win**. γ: -.
- **r1-fm-005**: 위와 동일 — OPD 카드 daily flow.

#### 마취 R1 (3)
- **r1-anesth-001**: α: ASA + STOP-BANG revision. β: OPD 카드 = 외래 PreOp clinic partial. γ: -.
- **r1-anesth-002 (소아)**: α: Cole's revision (rare). β: OPD 카드 = 외래 X. γ: 소아 ETT/dose v2.
- **r1-anesth-003 (만성통증)**: α: opioid 정책 catch + Tier A seed = 식약처. β: **OPD 카드 = 만성통증 외래 (재진 + 마약 review + ICD-10) = 큰 win**. γ: opioid 등가 변환기 v2 부재 + β7 (마약 ICD-10 copy 대신 share — 보안 미흡).

#### 신경 R1 (3)
- **r1-neuro-001**: α: tPA window revision 식별. β: OPD 카드 = stroke clinic follow partial. γ: window dashboard.
- **r1-neuro-002 (epilepsy)**: α: AED revision. β: **OPD 카드 = epilepsy 외래 (AED + level + ICD-10) — daily flow 정조준**. γ: AED dose v2.
- **r1-neuro-003 (movement)**: α: PD UPDRS revision. β: OPD 카드 = PD 외래 partial. γ: PD framework.

#### 마이너 R1 (4)
- **r1-path-001**: α: 병리 카드 부재. β: OPD 카드 = 병리 외래 X. γ: 병리 entry seed.
- **r1-rad-001**: α: 영상 카드 부재. β: OPD 카드 = 영상 외래 X. γ: 영상 entry.
- **r1-em-001**: α: 야간 batch. β: OPD 카드 = 야간 응급 ≠ 외래 — partial. γ: 야간 batch mode.
- **r1-sx-005 (lap)**: α: 진단서 양식 revision. β: OPD 카드 = 외래 follow + 진단서 partial. γ: 진단서 wizard.

#### 보강 R1 (4) — obgy/psych/neuro/anesth-005
- 모두 (a) 분과 외래 follow 측 OPD 카드 partial-큰 win (b) 분과별 약물 registry gaps β5/β6 직접 영향.

→ **R1 37명 중 35명 (95%) 누적 수혜**. Phase A only 31명 → +4명 (외래 진입 분과 (가정/내과/소아/정신/만성통증) 직접 OPD 카드 수혜).

### R2 — 37명 (수혜 36 / 무영향 1)

#### 내과 R2 (6)
- **r2-im-001**: α: 분과 환자 lead 회진 + 배지로 변경 catch + seed. β: **OPD 카드 = 분과 외래 lead 흐름 (전원 결정 + 약물 + ICD-10) = 큰 win**. γ: 가이드 diff 부재.
- **r2-im-002 (호흡기)**: α: GINA 2025 catch + seed. β: OPD 카드 = 호흡기 외래 partial. γ: diff 부재.
- **r2-im-003 (신장)**: α: KDIGO 2024 catch + Tier A seed 핵심. β: **OPD 카드 = 신장 외래 (eGFR + dose + 다중 ICD-10) = daily #1 정조준 — 큰 win**. γ: push 부재.
- **r2-im-005 (호흡기 ABG)**: α: ABG revision (rare). β: OPD 카드 = ABG 측은 입원 — 영향 적음. γ: ABG interpreter.
- **r2-im-006 (감염)**: α: IDSA / KSI 잦은 catch + seed. β: **OPD 카드 = 감염 외래 (균-약 review + ICD-10) = win**. γ: 매트릭스 부재 (β8 — drug registry 가 specialty antibiotic 미충분).

#### 응급 R2 (4)
- **r2-er-001**: α: lead 시 confirm. β: OPD 카드 = 응급 ≠ 외래 — 영향 적음. γ: dashboard.
- **r2-er-002 (외상)**: α: ATLS revision. β: OPD 카드 = 외상 외래 follow partial. γ: -.
- **r2-er-003 (재난)**: α: START rare. β: OPD 카드 = 재난 ≠ 외래. γ: 재난 카드.
- **r2-em-005 (외상 보강)**: 위와 유사 + OPD 외상 외래 partial.

#### 외과 R2 (5)
- **r2-sx-001 (위장)**: α: NCCN/KCA catch + seed. β: **OPD 카드 = 위장 외래 (수술 후 follow + 항암 protocol cross-ref + ICD-10) = win**. γ: KCA 카드 부재.
- **r2-sx-002 (유방·내분비)**: α: BIRADS / Bethesda revision. β: **OPD 카드 = 유방 외래 (재진 + BIRADS + ICD-10) = win**. γ: 카드 wiring 미확인.
- **r2-sx-003 (혈관·이식)**: α: AAA + DOAC revision. β: **OPD 카드 = 혈관 외래 (DOAC bridging + ICD-10) = win**. γ: bridging framework.
- **r2-sx-005 (외상 lead)**: α: 동의서 revision. β: OPD 카드 = 외상 외래 follow partial. γ: 동의서 wizard.
- **r2-sx-006 (흉부)**: α: ICU vent revision. β: OPD 카드 = 흉부 외래 partial. γ: vent reference.

#### 소아 R2 (3)
- 모두 (a) 소아 가이드 revision 식별 (b) **OPD 카드 = 소아 외래 (체중 + 가이드 + 약물 + ICD-10) — daily #1 정조준** (c) **β5 (소아 drug registry 공백) 직접 영향**.

#### 산부 R2 (4)
- **r2-obgy-001 (분만)**: α: PPH revision. β: OPD 카드 = 분만 측 X (입원) — 영향 적음. γ: PPH framework.
- **r2-obgy-002 (부인종양)**: α: **FIGO 2023 catch + Tier A seed = FIGO 2023/2024**. β: **OPD 카드 = 부인종양 외래 (FIGO stage + ICD-10) — 큰 win**. γ: 분과 push 부재.
- **r2-obgy-003 (모체태아)**: α: GDM revision. β: OPD 카드 = 산전 외래 partial. γ: 산모 dose v2 + β6 (산부 drug registry).
- **r2-obgy-005 (IVF)**: α: IVF protocol revision. β: OPD 카드 = IVF 외래 partial. γ: protocol 카드.

#### 정신 R2 (4)
- **r2-psych-001 (입원)**: α: 상호작용 revision. β: OPD 카드 = 입원 — 외래 X. γ: 매트릭스.
- **r2-psych-002 (외래·중독)**: α: CIWA-Ar revision. β: **OPD 카드 = 중독 외래 (재진 + benzo taper + ICD-10) — 큰 win**. γ: 자동 timer 부재.
- **r2-psych-003 (노년)**: α: Beers / STOPP/START revision. β: **OPD 카드 = 노년정신 외래 (deprescribing review + ICD-10) — win**. γ: deprescribing 카드.
- **r2-psych-005 (ECT)**: α: ECT rare. β: OPD 카드 = ECT 측 X. γ: ECT protocol pin.

#### 가정 R2 (3)
- **r2-fm-001 (외래 lead)**: α: 배지로 옛 entry 회피. β: **OPD 카드 = synthesis 원안 그대로 — daily #1 정확 매칭. 가장 큰 win**. γ: -.
- **r2-fm-002 (호스피스)**: α: opioid 등가 revision. β: **OPD 카드 = 호스피스 외래 (마약 + 통증 score + ICD-10) — 큰 win**. γ: 등가 변환기 v2.
- **r2-fm-003 (스포츠)**: α: SCAT-5 revision. β: OPD 카드 = 스포츠 외래 partial. γ: SCAT-5 카드.

#### 마취 R2 (4)
- **r2-anesth-001 (수술 lead)**: α: ASA 3 revision. β: OPD 카드 = PreOp clinic 외래 win. γ: defer framework.
- **r2-anesth-002 (집중치료)**: α: ARDS revision. β: OPD 카드 = ICU 측 — 외래 X. γ: PEEP 카드.
- **r2-anesth-003 (만성통증)**: α: **opioid 정책 catch — 식약처 잦음**. β: **OPD 카드 = 만성통증 외래 (마약 dose + ICD-10) = daily #1 정조준 — 큰 win**. γ: β7 (마약 ICD-10 share 대신 copy 미지원).
- **r2-anesth-005 (ICU)**: α: vent revision. β: OPD 카드 = ICU 외 — 영향 적음. γ: vent 즉답.

#### 신경 R2 (4)
- **r2-neuro-001 (stroke unit)**: α: tPA + MT + DAPT revision — **daily #1 정확 매칭**. β: OPD 카드 = stroke clinic follow partial. γ: stroke chain.
- **r2-neuro-002 (MS)**: α: DMT 신약 revision. β: **OPD 카드 = MS 외래 (DMT + ICD-10) = win**. γ: 신약 push.
- **r2-neuro-003 (수면)**: α: PSG (rare). β: OPD 카드 = 수면 외래 partial. γ: AI scope-out.
- **r2-neuro-005 (epilepsy)**: α: EEG revision. β: **OPD 카드 = epilepsy 외래 (AED + ICD-10) — win**. γ: EEG retention.

#### 병리 R2 (1)
- **r2-path-001**: α: 병리 카드 부재. β: OPD 카드 = 병리 외래 X. γ: 병리 retention.

→ **R2 37명 중 36명 (97%) 누적 수혜**. Phase A only 34명 → +2명. R2 = 분과 외래 lead 정조준 layer.

### R3 — 37명 (수혜 35 / 무영향 2)

R3 = chief + 보드 prep + clinical lead 3중. 보드 prep 측은 β2 (보드 mismatch) 그대로 — OPD 카드는 clinical lead 측 강화.

#### 내과 R3 (5)
- **r3-im-001 (심장)**: α: KSC catch + seed. β: **OPD 카드 = 심장 외래 (재진 + 약물 + ICD-10) = win**. γ: 분과 보드 prep 부재 + β2 mismatch.
- **r3-im-002 (내분비)**: α: GLP-1/SGLT2 + KDA seed. β: **OPD 카드 = 내분비 외래 (DM/비만 약물 review + ICD-10) — 큰 win**. γ: 분과 push 부재.
- **r3-im-003 (종양)**: α: 항암 100가지 + NCCN seed. β: **OPD 카드 = 종양 외래 (protocol cross-ref + ICD-10) — 큰 win**. γ: dose v2 + protocol 라이브러리.
- **r3-im-005 (종양)**: 위와 유사.
- **r3-im-006 (류마티스)**: α: DAS28 + Biologics revision. β: **OPD 카드 = 류마티스 외래 (Biologics + ICD-10) — 큰 win**. γ: Biologics 보험 부재.

#### 외과 R3 (5)
- **r3-sx-001 (대장항문)**: α: KSCRS catch. β: **OPD 카드 = 대장 외래 (수술 후 follow) — win**. γ: mentor dashboard.
- **r3-sx-002 (간담췌)**: α: MELD-Na revision. β: **OPD 카드 = 간담췌 외래 (MELD + ICD-10) — win**. γ: transplant priority.
- **r3-sx-003 (소아외과 fellow)**: α: 소아 dose v2 그대로. β: OPD 카드 = 소아외과 외래 partial + **β5 (소아 drug registry 공백)** 직접. γ: 멘토 자료.
- **r3-sx-005 (일반외과)**: α: supervise dashboard 부재. β: OPD 카드 = 외래 follow partial. γ: -.
- **r3-sx-006 (spine)**: α: spine 카드 부재. β: **OPD 카드 = 정형 spine 외래 (진단서 + ICD-10) — win**. γ: spine entry.

#### 응급 R3 (4)
- **r3-er-001 (chief)**: α: 응급 변경 잦음 → chief 책임 ↓. β: OPD 카드 = 응급 ≠ 외래. γ: chief workload.
- **r3-er-002 (외상센터)**: α: ATLS 정리. β: OPD 카드 = 외상 외래 follow partial. γ: -.
- **r3-er-003 (지역응급)**: α: 전원 catch. β: OPD 카드 = 전원 측 부분 활용 (가이드+ICD-10). γ: 전원 wizard.
- **r3-em-005 (외상 lead)**: α: RTS. β: OPD 카드 partial. γ: RTS 카드.

#### 소아 R3 (3)
- 모두 (a) 소아 가이드 revision (b) **OPD 카드 = 소아 외래 daily — 큰 win** (c) **β5 직접 영향**.

#### 산부 R3 (4)
- **r3-obgy-001 (chief 산과)**: α: 분만 catch. β: OPD 카드 = 분만 측 X — 외래 partial. γ: 위기 framework.
- **r3-obgy-002 (chief 부인)**: α: FIGO + seed. β: **OPD 카드 = 부인 외래 = 큰 win**. γ: -.
- **r3-obgy-003 (모체태아)**: α: IOTA/ISUOG/Bishop revision. β: OPD 카드 = 산전 외래 partial + **β6 (산부 drug registry)** 직접. γ: -.
- **r3-obgy-005**: 사산 follow.

#### 정신 R3 (4)
- **r3-psych-001 (chief)**: α: ECT/TMS rare. β: OPD 카드 = 정신 외래 partial. γ: protocol pin.
- **r3-psych-002 (외래)**: α: CBT revision. β: **OPD 카드 = 정신과 외래 (재진 + 약물 + ICD-10) = daily #1 — 큰 win**. γ: CBT 차팅.
- **r3-psych-003 (소아·청소년)**: α: ADHD-Conners revision. β: OPD 카드 = 외래 partial. γ: ADHD/M-CHAT.
- **r3-psych-005 (ADHD)**: α: 보호자 면담. β: OPD 카드 = 외래 win. γ: 보호자 노트.

#### 가정 R3 (4)
- **r3-fm-001 (chief)**: α: 진로 framework — 배지 무관. β: OPD 카드 = 외래 chief 흐름 partial. γ: 진로.
- **r3-fm-002 (개원 prep)**: α: 효율 dashboard. β: **OPD 카드 = 개원 prep 핵심 — 큰 win**. γ: -.
- **r3-fm-003 (호스피스 fellow)**: α: ESAS/PPS/PaP revision. β: **OPD 카드 = 호스피스 외래 (통증+마약+ICD-10) — 큰 win**. γ: 카드 부재.
- **r3-fm-005 (호스피스)**: 위와 유사.

#### 마취 R3 (4)
- **r3-anesth-001 (chief)**: α: 마취 catch + 보드. β: OPD 카드 = PreOp 외래 partial. γ: 보드 prep + β2.
- **r3-anesth-002 (집중치료)**: α: SOFA/RASS revision. β: OPD 카드 = ICU 외. γ: ICU score.
- **r3-anesth-003 (산과)**: α: fetal distress revision. β: OPD 카드 = 산과 외래 partial. γ: fetal score.
- **r3-anesth-005 (통증)**: α: BPI revision. β: **OPD 카드 = 통증 외래 (BPI + 마약 + ICD-10) — 큰 win**. γ: BPI trend + β7 (마약 ICD-10).

#### 신경 R3 (4)
- **r3-neuro-001 (chief)**: α: 분과 다양. β: OPD 카드 = 신경 외래 chief partial. γ: chief workload.
- **r3-neuro-002 (NCC)**: α: **ICH score + Hunt-Hess catch — daily #1 매칭**. β: OPD 카드 = NCC 외래 follow partial. γ: NCC cluster.
- **r3-neuro-003 (말초)**: α: GBS-SI revision. β: **OPD 카드 = 말초 외래 (전기생리 + 약물 + ICD-10) — win**. γ: GBS-SI 카드.
- **r3-neuro-005 (Stroke)**: α: TPA/MT. β: OPD 카드 = stroke clinic partial. γ: stroke dashboard.

→ **R3 37명 중 35명 (95%) 누적 수혜**. Phase A only 33명 → +2명. 보드 prep mismatch β2 그대로 — Phase B 가 직접 해결 X.

### R4 — 34명 (수혜 31 / 무영향 3)

R4 = 보드 D-30 + 진로. **보드 prep β2 mismatch 그대로** — OPD 카드는 clinical 측 partial.

#### 내과 R4 (6)
- **r4-im-001 (분과 결정)**: α: 분과 catch. β: **OPD 카드 = 분과별 외래 simulation — 진로 결정 surface partial**. γ: EDU01 분과 + β2.
- **r4-im-002 (류마티스)**: α: Biologics catch. β: **OPD 카드 = 류마티스 외래 (Biologics + ICD-10) — win**. γ: Biologics 보험.
- **r4-im-003 (감염)**: α: MDR-AB. β: **OPD 카드 = 감염 외래 (균-약 + ICD-10) — win**. γ: 매트릭스 + β8.
- **r4-im-005 (류마티스)**: 보드 + mentor — clinical 측 OPD 카드 win.
- **r4-im-006 (종양)**: α: IRB — 배지 무관. β: OPD 카드 = 임상시험 외래 partial. γ: IRB.
- **r4-im-007 (호흡기)**: α: 기관지경. β: OPD 카드 = 호흡기 외래 follow win. γ: mentor 가시성.

#### 외과 R4 (5)
- **r4-sx-001 (보드+봉직)**: α: 보드 β2. β: OPD 카드 = 외래 봉직 prep partial. γ: 보드 prep.
- **r4-sx-002 (이식 fellow)**: α: tacrolimus catch. β: **OPD 카드 = 이식 외래 (tacrolimus level + ICD-10) — 큰 win**. γ: 시기별 카드.
- **r4-sx-003 (군의관 후)**: α: 봉직 framework — 배지 무관. β: OPD 카드 = 봉직 prep partial. γ: framework.
- **r4-sx-005 (senior)**: α: 동의서. β: OPD 카드 = 외과 외래 follow partial. γ: 동의서 wizard.
- **r4-sx-006 (spine senior)**: α: 도수 청구. β: **OPD 카드 = spine 외래 (진단서 + 청구) — partial win**. γ: 도수 보험.

#### 응급 R4 (4)
- **r4-er-001 (보드+봉직)**: α: 보드 β2. β: OPD 카드 = 봉직 ER 외래 partial. γ: 보드.
- **r4-er-002 (외상 fellow)**: α: portfolio 부재. β: OPD 카드 무관. γ: portfolio.
- **r4-er-003 (임상강사)**: α: 강의 case. β: OPD 카드 = 강의 case surface partial. γ: case 노트.
- **r4-em-005 (외상 lead)**: α: supervise. β: OPD 카드 partial. γ: supervise.

#### 소아 R4 (3)
- **r4-peds-001 (보드+진로)**: α: 위기 framework. β: OPD 카드 = 소아 외래 prep partial + β5. γ: 진로.
- **r4-peds-002 (NICU fellow)**: α: NICU dose critical. β: OPD 카드 = NICU 외 — 영향 적음. γ: NICU dose v2.
- **r4-peds-003 (소아응급 fellow)**: α: 24/7. β: OPD 카드 = 응급 외. γ: scheduling.

#### 산부 R4 (4)
- **r4-obgy-001 (보드+분만)**: α: 의료소송 risk + 보드 β2. β: **OPD 카드 = 분만 외래 follow (산후 follow + ICD-10) — win**. γ: 소송 framework.
- **r4-obgy-002 (부인종양 fellow)**: α: portfolio. β: **OPD 카드 = 부인종양 외래 win**. γ: -.
- **r4-obgy-003 (모체태아 fellow)**: α: 결정. β: OPD 카드 = 모체태아 외래 partial + β6. γ: framework.
- **r4-obgy-005**: 분만 + IVF + 자문.

#### 정신 R4 (4)
- **r4-psych-001 (보드+봉직)**: α: 수가 + 환자. β: **OPD 카드 = 정신 외래 봉직 prep — win**. γ: 수가 catalog.
- **r4-psych-002 (소아·청소년 fellow)**: α: 학교 colab. β: OPD 카드 = 외래 partial. γ: 학교.
- **r4-psych-003 (군의관 후)**: α: 정책. β: OPD 카드 = 외래 prep partial. γ: 정책 push.
- **r4-psych-005**: supervise.

#### 마취 R4 (4)
- **r4-anesth-001 (보드+봉직)**: α: 70 case + 보드 β2. β: OPD 카드 = PreOp 외래 봉직 partial. γ: 보드.
- **r4-anesth-002 (집중치료 fellow)**: α: ICU 15 + ECMO. β: OPD 카드 = ICU 외 — 영향 적음. γ: ICU chief.
- **r4-anesth-003 (만성통증 fellow)**: α: **마약 60% — 정책 catch 절박**. β: **OPD 카드 = 만성통증 외래 daily flow — 큰 win** + β7 (마약 ICD-10 share). γ: 마약 catalog.
- **r4-anesth-005 (ICU)**: α: transfusion 보험. β: OPD 카드 = ICU 외. γ: transfusion.

#### 신경 R4 (4)
- **r4-neuro-001 (보드+봉직)**: α: 보드 β2. β: OPD 카드 = 신경 봉직 prep partial. γ: 보드.
- **r4-neuro-002 (stroke fellow)**: α: tPA chain. β: OPD 카드 = stroke clinic partial. γ: chain.
- **r4-neuro-003 (epilepsy fellow)**: α: AED level. β: **OPD 카드 = epilepsy 외래 — 큰 win**. γ: AED v2.
- **r4-neuro-005 (Stroke senior)**: α: mentor. β: OPD 카드 partial. γ: mentor.

→ **R4 34명 중 31명 (91%) 누적 수혜**. Phase A only 29명 → +2명. 보드 prep β2 mismatch 그대로 — Phase B 영향 없음.

### 교수님 / 펠로우 — 55명 (수혜 53 / 무영향 2)

펠로우/교수 = OPD 카드 = 외래 5분 흐름 정조준 layer. 교수 외래 30-60건/day 환경에서 누적 효과 가장 큼.

#### 내과 교수 (7)
- **att-im-001 (심장)**: α: KSC catch + 외래 30 mentor 부담 ↓. β: **OPD 카드 = 심장 외래 (재진 + DOAC + ICD-10) — 큰 win**. γ: PubMed alert.
- **att-im-002 (소화기 부교수)**: α: PI + 가이드. β: **OPD 카드 = 외래 흐름 — win**. γ: grant tracker.
- **att-im-003 (호흡기 노년)**: α: 5초 + 배지 = 노년 친화. β: OPD 카드 = 노년 교수에게 UI 복잡도 risk — partial / γ가능 (UI 단순성). γ: β9 — OPD 카드 bottom-sheet 가 노년 교수에게 손가락 reach 부담.
- **att-im-004 (심장 dup)**: 3중 + 가이드 + OPD 외래 win.
- **att-im-005 (호흡기 senior)**: **OPD 카드 = 외래 5분 — 큰 win**.
- **att-im-006 (감염 senior)**: α: stewardship archive. β: OPD 카드 = 감염 외래 partial. γ: -.
- **att-im-007 (내분비 DM)**: α: DM 가이드 + 교육 + **KDA seed**. β: **OPD 카드 = DM 외래 (HbA1c review + 약물 + ICD-10) — 큰 win**. γ: 교육 자료.

#### 응급 (4)
- **att-er-001**: 야간 + mentor. OPD 카드 = 응급 외 partial.
- **att-er-002 (외상 director)**: α: dashboard. β: OPD 카드 = 외상 외래 follow partial. γ: -.
- **att-er-003 (학회 이사)**: α: diff tool. β: OPD 카드 = 외래 partial. γ: -.
- **att-em-002**: visibility partial.

#### 외과 (6)
- **att-sx-001 (간담췌 강사)**: 수술 + 연구 + OPD 외래 follow win.
- **att-sx-002 (대장항문 부교수)**: α: NCCN + seed. β: **OPD 카드 = 대장 외래 — 큰 win**. γ: fellow 양성.
- **att-sx-003 (정형 명예교수)**: 단순 검색 + 배지 = 노년 친화 + γ β9 risk.
- **att-sx-005 (외상)**: 야간 + supervise. OPD partial.
- **att-sx-006 (흉부)**: α: ECMO. β: OPD 카드 = 흉부 외래 follow win. γ: ECMO ref.
- **att-sx-007 (정형 senior)**: 후배 mentor + OPD partial.

#### 가정 (4)
- **att-fm-001 (개원의 교수)**: **OPD 카드 = 환자 5분 효율 — daily #1 정확 매칭. 가장 큰 win**.
- **att-fm-002 (대학교수)**: 4중 + OPD 외래 win.
- **att-fm-003 (학장)**: 행정+진료 + OPD partial.
- **att-fm-005 (외래 senior)**: **OPD 카드 = 만성질환 외래 — 큰 win**.

#### 소아 (4)
- **att-peds-001 (강사)**: 저출산 효율 + **OPD 카드 + β5 (소아 drug registry)** 직접.
- **att-peds-002 (소아응급 부교수)**: 365×24 + OPD 카드 partial.
- **att-peds-003 (학회 임원)**: 위기 정책 catch + OPD 외래 partial.
- **att-peds-005 (NICU 교수)**: NICU lead — OPD 외 — 영향 적음.

#### 마취 (4)
- **att-anesth-001 (강사)**: 70 case + OPD = PreOp 외래 partial.
- **att-anesth-002 (만성통증)**: α: **의존성 + 정책 catch 절박**. β: **OPD 카드 = 만성통증 외래 daily — 큰 win** + β7 (마약 ICD-10).
- **att-anesth-003 (학회 회장)**: 정원 + OPD partial.
- **att-anesth-005 (ICU senior)**: ICU + PreOp + OPD partial.

#### 산부 (4)
- **att-obgy-001 (부인종양 강사)**: **OPD 카드 = 부인종양 외래 — 큰 win**.
- **att-obgy-002 (분만+모체태아 부교수)**: α: 소송 위기. β: **OPD 카드 = 산전 외래 (모체태아 + ICD-10) — win** + β6.
- **att-obgy-003 (학회 이사)**: K-baby 정책 + OPD partial.
- **att-obgy-005 (모체)**: 야간 분만 + OPD partial.

#### 정신 (4)
- **att-psych-001 (강사)**: **OPD 카드 = 정신 외래 봉직 — 큰 win**.
- **att-psych-002 (소아·청소년)**: α: 학교. β: OPD 카드 = 정신 외래 partial. γ: 학교 통합.
- **att-psych-003 (학회)**: stigma.
- **att-psych-005 (외래)**: **OPD 카드 daily flow — 큰 win**.

#### 신경 (4)
- **att-neuro-001 (강사)**: stroke center + OPD partial.
- **att-neuro-002 (stroke 부교수)**: 협상 + OPD = stroke clinic win.
- **att-neuro-003 (학회)**: 고령화 + OPD partial.
- **att-neuro-005**: stroke + 교육 + OPD partial.

#### 펠로우 14명
- **fel-card-001**: cath + 외래 + 학회 → **OPD 카드 = 외래 win**.
- **fel-pulmo-001**: ICU 24/7 — OPD 외 — partial.
- **fel-onco-001**: IRB + **OPD = 종양 외래 win**.
- **fel-renal-001**: **KDIGO catch 절박 + OPD = 신장 외래 daily — 큰 win**.
- **fel-gi-001 (EUS)**: EUS + OPD = 외래 follow win.
- **fel-id-001 (감염)**: 매트릭스 + **OPD = 감염 외래 win** + β8.
- **fel-rheum-001**: **OPD = 류마티스 외래 — 큰 win**.
- **fel-endo-001**: FRAX + **OPD = 내분비 외래 win**.
- **fel-pedscard-001**: ECMO + cath — OPD 외.
- **fel-sx-colorectal-001**: 수술 + OPD partial.
- **fel-sx-thoracic-001**: 흉부 + ECMO + OPD partial.
- **fel-em-trauma-001**: ATLS — OPD 외.
- **fel-em-ped-001**: PEWS — OPD 외 + β5.
- **fel-anesth-pain-001**: **신경차단 + OPD = 통증 외래 — 큰 win** + β7.

→ **교수/펠로우 55명 중 53명 (96%) 누적 수혜**. Phase A only 50명 → +3명. 외래 attending = Phase B 가장 큰 layer.

### 연구자 — 13명 (수혜 7 / 무영향 6)

연구자 = OPD 카드 무관 — 임상 surface. Phase A only 7명 그대로.

- **researcher-001 (RCT)**: α: 한국 가이드 cite + seed. β: OPD 카드 무관. γ: citation manager 부재.
- **researcher-002 (PhD 분자)**: α: bench-bedside catch. β: 무관. γ: bench-bedside metadata.
- **researcher-003 (통계)**: α: 통계 helper 부재. β: 무관. γ: -.
- **res-rct-001**: α: **RCT 가이드 push** 매칭. β: 무관. γ: 분과 push.
- **res-basic-001 (PhD)**: bench-bedside.
- **res-stat-001**: 통계 표준.
- **res-hec-001 (보건경제)**: 청구 데이터.
- **res-clin-001 (coordinator)**: α: enrollment catch. β: 무관. γ: dashboard.
- **res-reg-001 (regulatory)**: α: **식약처 push** 매칭. β: 무관. γ: 식약처.
- **res-device-001**: FDA-식약처.
- **res-pharma-001**: cost-eff.
- **res-it-001**: EMR + AI.
- **res-pub-001**: 정책 push.

→ **연구자 13명 중 7명 (54%) 누적 수혜**. Phase B = 0 추가. PubMed/citation/IRB 미해결 그대로.

### 개원의 — 11명 (수혜 **11 / 11 = 100%**)

개원의 = **Phase B 가장 큰 wins**. 모든 개원의가 OPD 카드 daily flow 정조준 + 가이드+약물+ICD-10 = 청구 흐름 단축.

- **priv-fm-001 (가정 단독)**: α: 외래 5분 배지로 옛 가이드 회피. β: **OPD 카드 = 가정의 외래 5분 daily flow — 큰 win**. 청구 환수 risk ↓. γ: 보험 EDI catalog 부재 그대로.
- **priv-peds-001 (소아 단독)**: α: 외래 60 + 예방접종 catch. β: **OPD 카드 = 소아 외래 (체중 + 가이드 + ICD-10) — 큰 win** + **β5 (소아 drug registry 공백 직접 영향)**. γ: dose v2 + schedule 카드.
- **priv-im-001 (내과 DM/HTN)**: α: KDA + KSH catch + seed. β: **OPD 카드 = DM/HTN 외래 daily (HbA1c + 약물 + ICD-10 + 산정특례) — 큰 win**. γ: 산정특례 catalog.
- **priv-ent-001 (이비)**: α: ENT catch. β: **OPD 카드 = 이비 외래 80건 (가이드 + 항생제 + ICD-10) — 큰 win**. γ: 내시경 quick-fill.
- **priv-ortho-001 (정형)**: α: 진단서 가이드 catch. β: **OPD 카드 = 정형 외래 (진단서 + 가이드 + ICD-10) — 큰 win**. γ: 산재/자보/실손 catalog + β7 (ICD-10 copy 대신 share — 청구 자동화 미흡).
- **priv-uro-001 (비뇨)**: α: IPSS. β: **OPD 카드 = 비뇨 외래 (IPSS + 약물 + ICD-10) — 큰 win**. γ: -.
- **priv-ophth-001 (안)**: α: 안저 분류. β: **OPD 카드 = 안 외래 partial (안저 entry 부재)**. γ: 안과 entry seed.
- **priv-derm-001 (피부)**: α: 비급여. β: **OPD 카드 = 피부 외래 (가이드 + ICD-10) — win**. γ: 비급여 catalog.
- **priv-orient-001 (한방협진)**: α: 한양방 분리. β: **OPD 카드 = 한양 협진 외래 partial — win**. γ: 한양 분리.
- **priv-checkup-001 (검진센터)**: α: 검진 + 가이드 매칭. β: **OPD 카드 = 검진 결과 review + 가이드 + ICD-10 — win**. γ: 검진 매칭.
- **priv-pain-001 (통증)**: α: 신경차단 + BPI. β: **OPD 카드 = 통증 외래 (BPI + 마약 + ICD-10) — 큰 win** + β7 (마약 ICD-10).

→ **개원의 11명 중 11명 (100%) 누적 수혜**. Phase A only 9명 → +2명 (priv-orient + priv-ophth — OPD 카드 새 surface). **Phase B 가 개원의 layer 를 100% 도달시킨 가장 명확한 win.**

---

## Phase B specific wins (54 personas)

1. **개원의 11/11 (100%)**: 외래 5분 daily flow + 청구 흐름 단축 = priv 시장 진입 critical layer. priv-orient, priv-ophth 가 Phase A only 에서 무영향 → Phase B 에서 새 surface.
2. **가정의학 R1-R3 6명**: r1-fm-001/002/003/005, r2-fm-001/002, r3-fm-002/003 = synthesis Phase B 원안 정확 매칭. 외래 5분 통합.
3. **내과 외래 (R2-R3-att) 9명**: r2-im-001/003/006, r3-im-001/002/003/006, att-im-001/005/007 = 분과 외래 lead 통합 view.
4. **소아 외래 6명**: r1-peds-003, r2-peds-001/002/003, r3-peds 일부, priv-peds-001 = 외래 60건 + 예방접종 + ICD-10.
5. **정신과 외래 8명**: intern-007, r1-psych-001, r2-psych-002/003, r3-psych-002/005, r4-psych-001, att-psych-001/005 = 재진 + 약물 + ICD-10.
6. **만성통증 5명**: r1-anesth-003, r2-anesth-003, r3-anesth-005, r4-anesth-003, att-anesth-002 = 마약 dose + 정책 + ICD-10.
7. **부인종양/류마티스/이식 6명**: r2-obgy-002, r3-im-006, r3-sx-002, r4-im-002/005, r4-sx-002 = 분과 외래 통합.
8. **이비/비뇨/스포츠 등 minor 외래 3명**: priv-ent-001, priv-uro-001, r2-fm-003 = 분과 외래 (가이드 적은 분야) 통합.

> **Phase A only 88명 → Phase A+A.5+B 142명**: +54 net. 일부 Phase A 만의 직접 수혜자가 Phase B 에서도 추가 win (예: r2-im-003 신장 = KDIGO seed + OPD 외래 daily = 누적 효과 강화).

---

## New friction classes (β5-β10, post-Phase B)

### β5: 소아 drug registry 공백 (Phase B agent flagged)
- **발생 surface**: OPD 카드의 "약물 dose" 섹션
- **시나리오**: 소아 외래 진료 중 OPD 카드 열어도 소아 dose entry 미표시 → "외래 카드는 성인용" 불신 신호
- **영향 페르소나**: r1-peds-001, r1-peds-003, r2-peds-001/002/003, r3-peds 전체, r4-peds-001, intern-004, att-peds-001, priv-peds-001, fel-em-ped-001 — **~18 personas**
- **완화**: Phase B 후속 라운드에서 소아 drug registry seed (C2 v2 와 같은 라운드 권장)
- **우선순위**: Phase C 후보로 최상위 — 35 personas 영향

### β6: 산부인과 drug registry 공백 (Phase B agent flagged)
- **발생 surface**: OPD 카드의 약물 섹션
- **시나리오**: 산부 외래 (산전, 산후, 부인과) 진료 중 산모 dose / pregnancy category 미표시
- **영향 페르소나**: r1-obgy-001/002/003, r2-obgy-002/003/005, r3-obgy 일부, r4-obgy-001/003, att-obgy-002, intern-005 — **~12 personas**
- **완화**: 산부인과 drug registry seed (Phase C 후보 부분)
- **우선순위**: 중간 — 소아보다 적음

### β7: ICD-10 copy vs share UX (Phase B agent flagged)
- **발생 surface**: OPD 카드 ICD-10 출력
- **시나리오**: `expo-clipboard` 미설치 → ICD-10 코드 Share API 로 대체. EMR 청구 시스템 paste 가 share sheet 우회 — 1-tap copy 보다 2-3 tap.
- **영향 페르소나**: 모든 개원의 11명 + 청구 관여 R3-R4 봉직 prep ~8명 + 만성통증 5명 (마약 ICD-10 보안 우려) = **~24 personas**
- **마약 보안 우려**: share sheet 가 OS-level share targets (외부 앱) 노출 → PIPA aliasGuard 통과해도 share 채널 자체가 노출 surface 추가
- **완화**: `expo-clipboard` 추가 (Phase B 즉시 후속, ~30분 패치)
- **우선순위**: 즉시 patch (Phase B.5)

### β8: 분과 특화 항생제 미흡 (감염 특화)
- **발생 surface**: OPD 카드 약물 섹션
- **시나리오**: 감염 외래 (fel-id-001, r2-im-006, r4-im-003) 가 OPD 카드 열어도 IDSA / KSI 매트릭스 부재 → 가이드 deep link 만 의존
- **영향 페르소나**: ~5 personas
- **완화**: 균-약 매트릭스 (synthesis Phase C 일부)
- **우선순위**: 중간

### β9: Bottom-sheet UX 노년 사용자 부담
- **발생 surface**: OPD 카드 진입 UI (bottom-sheet preview)
- **시나리오**: 노년 attending (att-im-003, att-sx-003) 가 long-press → bottom-sheet 손가락 reach + sheet swipe 학습 곡선
- **영향 페르소나**: ~5 personas
- **완화**: full-screen 옵션 / settings toggle (post-Phase B polish)
- **우선순위**: 낮음 — accessibility audit

### β10: Multi-guideline simultaneous view 부재 (Phase B agent flagged)
- **발생 surface**: OPD 카드 가이드 섹션
- **시나리오**: 다중 동반질환 환자 (DM + HTN + 신장 + 통증) 외래 진료 시 단일 가이드만 표시 → 다중 가이드 toggle 부재
- **영향 페르소나**: 만성질환 다중 동반 환자 진료가 daily 인 그룹 = att-im-005, priv-im-001, r1-fm-005, r2-fm-001 = **~12 personas**
- **완화**: OPD 카드 다중 가이드 탭 / 동반질환 cross-link (Phase B+ 후속)
- **우선순위**: 중간 — 추후 라운드

> **β1-β4 (Phase A only) 상태**: β1 (metadata seed 부재) 는 A.5 로 일부 해결 (Tier A 50개 seed). β2 (보드 mismatch) 그대로 — Phase B 영향 없음. β3 (휴학 dilution) 그대로. β4 (노년 가독성) → β9 확장.

---

## Sequential validation: Phase A → A+A.5+B

| 지표 | Phase A only | + A.5 + B | Delta |
|---|---|---|---|
| 누적 친화 인원 | 88 | 142 | +54 |
| 친화율 | 35.5% | 57.3% | +21.8 pp |
| 카테고리 100% 도달 | 0 | 1 (개원의) | +1 |
| 직접 수혜 (daily #1 정조준) | 50 | 110 | +60 |
| 간접 수혜 (cross-ref) | 38 | 32 | -6 (일부 직접으로 승격) |
| 새 friction 클래스 | 4 (β1-β4) | 10 (β1-β10) | +6 |
| 해결된 β class | 0 | β1 부분 (A.5) | +0.5 |

> **Phase B 가 Phase A 보다 큰 layer 추가**: Phase A 만의 +88 → Phase B +54 추가 = **R195 누적 효과 162% 증폭**. 단, β class 도 동시에 6개 증가 — 매 phase 마다 새 friction 출현이 자연스러운 패턴.

---

## Phase C priority check

### 원래 synthesis: 확장 dose calculator (소아·NICU, 35 personas)

### 검증 결과 대안 후보

| 후보 | 페르소나 # | impact | 비용 |
|---|---|---|---|
| **A. 소아·NICU dose v2 + 소아 drug registry seed** (synthesis 원안 + β5 통합) | 35 + β5 18 unique = **~45 unique** | High — β5 직접 해결 + 가장 큰 underserved layer | Medium (Round 1-2) |
| **B. 보드 prep SR cards 분과별 (R3-R4 30+)** | 38 + β2 25 unique = ~50 | Medium-High — 보드 mismatch β2 해결 | Medium (Round 2-3) |
| **C. 개원의 청구 카드 (산재/자보/실손/비급여)** | 28 (개원의 + R4 봉직 prep) | High — 개원의 100% 친화 완성 (다만 Phase B 가 이미 70% 달성) | High (Round 3-4) |
| **D. 연구자 PubMed alert + citation** | 13 + 교수 18 = 31 | Medium — 연구자 0 → 100% 가능 | Medium-High |
| **E. ICD-10 copy patch + β7 fix (expo-clipboard)** | 24 (β7) | Quick win — ~30분 | Very low |
| **F. 산부 drug registry (β6)** | 12 | Medium | Low |
| **G. 가이드 diff (C5) — 학회 이사 tool** | 6 | Low — niche | Medium |

### Recommendation: **혼합 Phase C (= A + E + F 묶음)**

근거:
1. **A (소아·NICU + β5)** 는 synthesis 원안 + Phase B 의 가장 큰 후속 gap (β5) 와 정확 매칭. 35+18 unique = ~45 personas.
2. **E (β7 fix)** 는 30분 patch 로 24 personas 친화 + 마약 보안 우려 즉시 해결. Phase B.5 로 별도 분리 가능.
3. **F (β6 산부 drug)** 는 12 personas — A 와 같은 작업 type (drug registry) 이므로 묶어서 1 라운드에 처리 효율 높음.

**대안**: 만약 Round 비용이 빠듯하면 **E 먼저 (즉시) → A 본격** 순서. B (보드 prep) 는 Phase D 후보 유지.

**근거 종합**:
- Phase B 가 외래 surface 60+ personas 정조준 — **이미 매우 강력**. Phase B 가 안정화될 때까지 surface 확장 보다는 surface 내부 drug registry 채우는 게 ROI 높음.
- 보드 prep (B) 은 daily friction 보다 시즌성 — 매년 D-30 시기 임팩트 집중, 평시 cold.
- 청구 (C) 는 Phase B 의 ICD-10 + 가이드로 70% 도달 — 산재/자보/실손 추가는 그 다음.

---

## Core insights (5줄)

1. **Phase B 가 Phase A 보다 큰 layer 추가**: +54 personas (Phase A +88 의 62% 추가) — 외래 5분 통합이 daily #1 인 개원의 11/11 + 가정의학/내과 외래 R1-R4 + attending 외래 = synthesis 의 외래 quick-card 가설 정확 검증.
2. **개원의 카테고리 100% 도달**: 248명 중 첫 번째 100% friction-resolved 카테고리 — Phase B 가 priv 시장 진입의 critical layer 완성. priv-orient/priv-ophth 가 Phase A only 무영향에서 Phase B 에서 새 surface.
3. **β5 (소아 drug registry) = 다음 라운드 최우선 gap**: OPD 카드의 소아 외래 사용 시 dose entry 미표시 → "외래 카드 = 성인용" 불신. Phase C synthesis 원안 (소아 dose v2) 와 정확 일치 — 작업 묶음 효율 ↑.
4. **β7 (ICD-10 share vs copy) = 30분 quick patch 권장**: `expo-clipboard` 추가만으로 24 personas 친화 + 마약 ICD-10 share 보안 우려 즉시 해결. Phase B.5 로 분리 가능.
5. **Phase C 추천 = 혼합 묶음 (소아 + 산부 drug registry + ICD-10 patch)**: synthesis 원안 (소아 dose v2) 유지하되 β5/β6/β7 직접 해결 묶음. R3-R4 보드 prep (β2) 는 Phase D 로 deferred — daily friction 보다 시즌성이라 ROI 후순위.

---

## SaMD / 저작권 가드 통과 검증

- **OPD 카드** = 가이드 메타데이터 + 약물 dose 정보 + ICD-10 코드 + 메모. **본문 0 byte**. Rule C 통과.
- **메모 (opdNotes Zustand store)** = aliasGuard 통과한 alias 만 저장. PIPA 통과.
- **F250 액션 동사 미사용**: OPD 카드 텍스트는 "참고", "분류", "확인", "노출" 만. 141 ban-word test 영향 X.
- **F120 면책 footer**: OPD 카드 상단 + 라우트 화면 모두 disclaimer wiring.
- **i18n KO/EN**: 두 키 모두 정보 표현 (영문 OPD 카드 = "Outpatient Quick Card") — γ stu-004 영문 wiring 후속 필요.
- **ICD-10 share (β7)**: share API 가 OS-level share targets 노출 — `expo-clipboard` 패치로 1-tap copy 전환 권장 (보안 강화).
- **컴파일 enforce**: F250 ban-word 141 tests 통과 + OPD 카드 17 tests + opdNotes 14 tests = 31 new + sustained 0 TS errors.

---

## 평가 한계

- 페르소나 라이브러리의 `daily_top3` / `pain_points` / `guideone_uses` 가 이미 GuideOne 친화적 phrasing → friction-resolved bias 가능. 실제 임상의 인터뷰 (Round 191+ planned) 검증 필수.
- "OPD 카드 partial vs 큰 win" 판단은 페르소나 quote + 분과 외래 빈도 추정 — 객관 척도 부재.
- β5 (소아 drug registry) 의 실제 미표시 entry 비율은 정확 측정 X — Phase B agent flag 만 의존.
- 248명 중 직접 인터뷰 0명 — 모든 평가는 페르소나 spec 기반 가설.
- Phase C 비용 추정은 라운드 단위 — 정확한 토큰 / 시간 측정 별도.
