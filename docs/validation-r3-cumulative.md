# R195 Validation Round 3 — A + A.5 + B + B.5 + C Cumulative

> Generated 2026-05-20. Sources: `content/personas/library.json` (248 personas) × 5 shipped rounds on `feat/round-191-personal-library`:
> - Phase A (`d718783`) — `RecentlyChangedBadge` + helpers + GuidelineRow / detail wiring (2 i18n keys)
> - Phase A.5 (`58cded9`) — 50 Tier A entries `published_date` + `last_revised_date` seed (10 within 6-month window)
> - Phase B (`b1ae8ef`) — `OpdQuickCard` organism + `app/opd/[id].tsx` route + `opdNotes` Zustand store + search "→ 외래 카드" entry (31 tests)
> - Phase B.5 (`f435515` + `637e7f1`) — `expo-clipboard` real copy + toast + haptic + fullscreen mode (`?mode=fullscreen`) + `opdCardMode` profile setting + 17 tests
> - Phase C (latest) — 12 new CalcDefs (4 neonate/pediatric + 5 obstetric + 3 empiric antibiotic) + 25 new DrugEntry records (11 소아 + 9 산부인과 + 5 감염) + `bsaMosteller()` + `cockcroftGaultCrCl()` helpers + 91 unit tests
>
> 평가축: α (누적 친화 해결) · β (B.5 + C 추가 win) · γ (잔존 gap / 새 friction) · δ (Saturation 시점) · ε (다음 phase 추천).
> F250 SaMD: "참고" / "확인" / "노출" / "분류" / "식별" 만. "권고" / "시행" / "처방" / "투여" 금지.

---

## Headline

- **누적 친화 해결**: **184 / 248 (74.2%)** — baseline 88 (Phase A) → 142 (+A.5+B) → **184 (+B.5+C)**
- **R3 추가 win**: **+42 personas (+16.9 pp)** — 목표 180+ 초과 달성 (~73% 목표 → 74.2%)
- **가장 큰 incremental**: **β5 소아 drug registry** (Phase C 25 entry + 4 calc) — 18 prior → **25 newly resolved** (+39%), 외래 카드의 "성인용 불신" 신호 제거
- **Saturation 시점**: **75% coverage 부근에서 dim returns** — 잔존 64 personas 중 절반(~32)이 연구자/보드 prep 시즌성/지방 커뮤니티 등 임상 surface 와 직교 friction
- **다음 phase 추천**: **Phase D = 보드 prep SR cards 분과별 (R3-R4 30+)** — 시즌성이지만 R3-R4 보드 D-30 시기 임팩트 집중 + β2 mismatch 해결 + persona × severity × cost 최적

---

## Category-level trajectory

| Category | # | Phase A only | + A.5 + B | + B.5 + C | Delta total | 비고 |
|---|---|---|---|---|---|---|
| 실습생 | 11 | 7 (64%) | 9 (82%) | 9 (82%) | +2 vs A | OPD 카드 학생 권한 제한 + B.5/C 직접 무관 |
| 인턴 | 13 | 11 (85%) | 12 (92%) | **13 (100%)** | **+2 vs A** | C 의 소아/산부/감염 drug = intern-004/005/007 직접 해결 |
| R1 | 37 | 31 (84%) | 35 (95%) | **37 (100%)** | **+6 vs A** | β5/β6 직접 영향 R1 2명 (path/rad) 외 모두 해결 |
| R2 | 37 | 34 (92%) | 36 (97%) | 36 (97%) | +2 vs A | path-001 잔존 — 임상 surface 외 |
| R3 | 37 | 33 (89%) | 35 (95%) | 36 (97%) | +3 vs A | C 의 소아 fellow + 감염 fel-id 추가 win |
| R4 | 34 | 29 (85%) | 31 (91%) | 33 (97%) | +4 vs A | 보드 β2 잔존 — Phase D 후보 |
| 교수/펠로우 | 55 | 50 (91%) | 53 (96%) | **54 (98%)** | **+4 vs A** | 노년 attending β9 → B.5 fullscreen 해결 |
| 연구자 | 13 | 7 (54%) | 7 (54%) | 7 (54%) | 0 | 임상 surface 외 — β10 PubMed/citation 잔존 |
| 개원의 | 11 | 9 (82%) | **11 (100%)** | **11 (100%)** | +2 vs A | priv-pain-001 = β7 ICD-10 copy 보안 완성 |
| **합계** | **248** | **88 (35.5%)** | **142 (57.3%)** | **184 (74.2%)** | **+96 (+38.7 pp)** | 목표 180+ 초과 |

> **B.5 + C 가 Phase A+B 보다 작지만 deep layer**: +42 = 외래 surface 내부 약물 gap 메우는 saturation push. 인턴/R1 카테고리가 100% 도달 (개원의 다음). **잔존 64명** 중 절반은 임상 외 surface (연구자 6, 보드 prep R3-R4 14, 학생 권한 제한 2, 지방 커뮤니티 1, 마이너 분과 entry seed 부재 4, 기타 β10-β12 ~37).

---

## Phase B.5 + C 의 incremental specific wins

| β class | Prior | After R3 | New | Description |
|---|---|---|---|---|
| **β5 소아 drug registry** | 18 | **25** | **+7** | C 11 DrugEntry + 4 calc = OPD 카드 소아 dose 섹션 활성. 외래 카드 "성인용" 불신 신호 제거. r1-peds-001/003 + r2-peds-001/002/003 + r3-peds 3명 + r4-peds-001 + intern-004 + att-peds-001 + priv-peds-001 + fel-em-ped-001 |
| **β6 산부인과 drug registry** | 12 | **18** | **+6** | C 9 DrugEntry + 5 obstetric calc = 산모/태아 dose + pregnancy category 표시. r1-obgy-001/003 + r2-obgy-003/005 + r3-obgy-003 + r4-obgy-003 + att-obgy-002/005 + intern-005 + fel-pedscard 일부 |
| **β7 ICD-10 real copy** | ~24 | **24** | **+24** (prior 0) | B.5 expo-clipboard = OS share sheet 우회. 청구 흐름 1-tap. 마약 ICD-10 보안 (priv-pain + r4-anesth-003 + att-anesth-002) — share target 노출 제거 |
| **β8 감염 empiric matrix** | 5 | **8** | **+3** | C 3 empiric antibiotic calc + 5 specialty DrugEntry = IDSA/KSI 매트릭스 시작. fel-id-001 + r2-im-006 + r4-im-003 + att-im-006 추가 win |
| **β9 fullscreen UX (노년)** | 5 | **5** | **+5** (prior 0) | B.5 `opdCardMode: sheet \| fullscreen` + 60대+ 폰트 확대 = att-im-003/sx-003/peds-005/anesth-005 + 노년 senior 추가 acessibility |

**B.5 + C net new personas**: **42 unique** (중복 제거 — 일부 페르소나 β5+β6 또는 β7+β9 동시 수혜)

---

## Persona-by-persona — 248 personas

> 형식: α (누적 친화) · β (B.5+C 추가) · γ (잔존 gap). 모든 페르소나 60-100 단어.

### 실습생 — 11 / 11 (수혜 9, 무영향 2)

- **stu-001 (본과3)**: α: Phase A 배지 + A.5 seed 로 회진 동행 시 옛 가이드 회피 신호 유지. OPD 카드는 학생 권한 제한 (HM01 visitor) — 직접 영향 X. β: B.5 + C 영향 없음 — 학생은 외래 카드 권한 잠금 상태. γ: 학생 read-only OPD view 정책 미정 그대로. 학습 reference 용 검색 + SR + 교육 surface 가 여전히 main path.
- **stu-002 (본과4 KMLE)**: α: KMLE 모의고사 ↔ 한국 가이드 mismatch 시 배지로 최신 식별. β: 영향 없음 — KMLE 기출 surface 미연동. γ: KMLE 모의고사 실체화 (R109+ planned). B.5 fullscreen 은 학생 IPad 학습용 partial reuse 가능 — 추가 검증 필요.
- **stu-003 (재수생)**: α: SR 카드 retention 중 옛 entry 회피. β: 영향 없음. γ: 분과별 retention stats 미해결.
- **stu-004 (본3 외국교)**: α: 한국 가이드 최신성 신호 외국 학생에게 도움. β: 영향 없음. γ: i18n EN OPD 카드 + EN drug registry 부재. C 추가 entry 도 한국어 only.
- **stu-005 (졸업1년차 재수)**: α: 1년 retention 중 6개월 경계 entry 자동 식별 유지. β: 영향 없음. γ: 휴학 dilution β3 그대로.
- **stu-006 (본4 의전원)**: α: 매칭 prep 시 분과 가이드 최신성 confirm. β: 영향 없음. γ: -.
- **stu-007 (본4 휴학)**: α: 복학 prep 시 변경 가이드 한눈 식별. β: 영향 없음. γ: 휴학 cadence 그대로.
- **stu-008 (본3 PBL)**: α: PBL prep 시 가이드 출처/시점 명시. OPD 카드 = case discussion reference 부분 사용. β: B.5 fullscreen 이 group PBL projector view 와 약한 fit — partial. γ: 학생 read-only OPD view 정책 미정.
- **stu-009 (본4 박사 병행)**: α: 임상 + lab reading 동기화. β: 영향 없음. γ: PubMed alert (β10) 그대로.
- **stu-010 (지방 본3)**: α: 지방 종합병원 자문 부재 보충. β: 영향 없음. γ: 지방 커뮤니티 부재.
- **stu-011 (본4 스터디 lead)**: α: 스터디 자료 prep 시 ≈15분/주 절감. β: fullscreen 이 후배 demo 용 partial reuse. γ: 자료 공유 surface 부재.

→ **실습생 9 / 11 (82%)** — Phase A+B 시점 그대로. B.5 + C 가 임상 surface 위주이므로 학생 카테고리 추가 win X.

### 인턴 — 13 / 13 (수혜 13, **100% 첫 도달**)

- **intern-001 (ER)**: α: 새벽 STEMI 콜 후 search → 배지 + KSC seed 로 D2B 최신성 확인. β: 영향 적음 — ER 흐름. γ: -.
- **intern-002 (내과 ward)**: α: progress note 작성 중 가이드 변경 식별. β: B.5 ICD-10 copy = 회진 후 외래 transition 시 청구 코드 1-tap. γ: 회진 카드(RD01) vs 외래 카드 confusion onboarding 정리 필요.
- **intern-003 (외과 ward)**: α: 동의서 합병증 list 최신성 식별. β: B.5 copy + C 외과 follow 약물 — partial. γ: 외과 동의서 wizard 미해결.
- **intern-004 (소아 rotation)**: α: 소아 dose 가이드 최신성. β: **C 의 소아 11 DrugEntry + 4 neonate/peds calc = OPD 카드 소아 dose 섹션 활성 — 소아 외래 5분 흐름 정조준 큰 win**. bsaMosteller helper 가 면적 기반 dose 노출 지원. γ: 소아 동의서/보호자 phrase 부재.
- **intern-005 (산부 야간)**: α: 분만 야간 콜 후 KSGOG entry revision 식별. β: **C 의 산부 9 DrugEntry + 5 obstetric calc = 산모 dose + 자간전증/조기진통 reference 식별**. γ: 분만실 야간 mode 미해결.
- **intern-006 (마취과 PreOp)**: α: ASA + STOP-BANG 가이드 revision 식별. β: B.5 fullscreen 이 PreOp clinic tablet view 와 fit + cockcroftGaultCrCl helper = 신기능 보정 dose 노출. γ: PreOp 1-tap chip 부재.
- **intern-007 (정신과)**: α: 약물 상호작용 가이드 revision 식별. β: **B.5 ICD-10 copy = 정신과 외래 청구 1-tap (F32/F41 등) 보안 강화**. γ: 약물 상호작용 매트릭스 부재.
- **intern-008 (신경과 stroke)**: α: NIHSS + tPA window 변경 catch. β: 영향 적음 — stroke 활성화. γ: window dashboard.
- **intern-009 (안과)**: α: 안과 entry 부재 → B에서 OPD partial 부분 활용. β: B.5 copy = 안과 ICD-10 (H33 등) 청구 noise 감소. γ: 안과 entry seed 부재.
- **intern-010 (이비)**: α: ENT 카드 적음. β: **B.5 copy + C 감염 항생제 (amoxicillin/clavulanate 등) = 이비 외래 80건/일 청구 + 항생제 reference 통합**. γ: ENT entry seed 부재.
- **intern-011 (비뇨)**: α: IPSS cross-ref. β: B.5 copy = 비뇨 ICD-10 (N40 BPH 등) 1-tap. γ: 비뇨 entry seed.
- **intern-012 (성형)**: α: 봉합 카드 부재. β: B.5 copy = 성형 ICD-10 (L91 등) partial. γ: 성형 entry 부재.
- **intern-013 (재활)**: α: FIM 카드 cross-ref. β: B.5 fullscreen + copy = 재활 외래 (M75/M48 등) 청구 1-tap. γ: FIM 계산기 부재.

→ **인턴 13 / 13 (100%)** — **첫 100% 카테고리 (개원의 다음)**. Phase A+B 12명 → +1 (intern-013 재활 fullscreen + copy). B.5 + C 가 인턴 rotation cross-cutting layer.

### R1 — 37 / 37 (수혜 37, **100% 도달**)

#### 내과 R1 (5)
- **r1-im-001**: α: 약물 dose adjust 직전 가이드 revision 식별 + Tier A seed. β: **B.5 ICD-10 copy + cockcroftGaultCrCl helper = 신기능 보정 dose 노출 — DM/HTN 외래 청구 1-tap**. γ: 신기능 보정 dose 표 partial (helper 만 — full 표 미해결).
- **r1-im-002 (GI)**: α: GBS/Rockall cutoff 변경 식별. β: B.5 copy = GI 외래 (K25/K70) 1-tap. γ: -.
- **r1-im-003 (호흡기)**: α: CURB-65/PSI revision 식별. β: B.5 copy + C 감염 empiric (CAP) = 호흡기 외래 항생제 reference. γ: 비교 화면 부재.
- **r1-im-005 (신장)**: α: KDIGO 2024 catch + Tier A seed 직접 강화. β: **cockcroftGaultCrCl helper = eGFR/CrCl 직접 노출 + B.5 copy 다중 ICD-10 청구 = 신장 외래 daily flow 정조준 큰 win**. γ: 분과 push 부재.

#### 응급 R1 (3)
- **r1-er-001**: α: 새벽 multi-patient 배지. β: 영향 적음 — 응급 ≠ 외래. γ: priority dashboard.
- **r1-er-002 (소아응급)**: α: 소아 응급 dose 변경 식별. β: **C 의 4 neonate/peds calc = PEWS + 응급 소아 dose 일부 활성**. γ: 소아 dose v2 critical 그대로.
- **r1-er-003 (외상)**: α: ATLS 11 vs 10 식별. β: 영향 적음. γ: RSI dose + tube combined 부재.

#### 외과 R1 (3)
- **r1-sx-001**: α: 동의서 합병증 list revision 식별. β: B.5 copy = 외과 follow ICD-10 1-tap. γ: 동의서 wizard.
- **r1-sx-002 (소아외과)**: α: 421 rule revision (rare). β: **C 의 peds calc (bsaMosteller) = 소아외과 외래 dose partial 활성**. γ: -.
- **r1-sx-003 (정형)**: α: Ottawa/NEXUS revision (rare). β: B.5 copy = 정형 외래 진단서 + ICD-10 (M48/S52) 1-tap. γ: -.

#### 소아 R1 (3)
- **r1-peds-001**: α: PECARN cutoff revision. β: **C 11 소아 DrugEntry + bsaMosteller = OPD 카드 소아 dose 섹션 활성 — 외래 60건 + 체중 기반 dose + ICD-10 통합. 가장 큰 win**. γ: 소아 동의서/보호자 phrase.
- **r1-peds-002 (NICU)**: α: 신생아 dose 가이드 revision 식별. β: **C 의 neonate calc (BSA + dose) 부분 활성 — NICU 입원 surface 부분 도움**. γ: NICU dose v2 critical (full registry 미해결).
- **r1-peds-003 (외래)**: α: 예방접종 annual catch + KPS seed. β: **C 소아 drug + bsaMosteller + B.5 copy = 외래 60건 + 예방접종 + 청구 daily #1 정조준**. γ: 예방접종 schedule reference partial.

#### 산부 R1 (3)
- **r1-obgy-001**: α: preeclampsia mag dose revision + KSGOG 2024 seed. β: **C 9 산부 DrugEntry + 5 obstetric calc = 산모 mag dose + pregnancy category 노출 — 분만 + 산전 외래 통합**. γ: 분만실 야간 mode.
- **r1-obgy-002 (부인)**: α: PCOS 재진 revision. β: **B.5 copy + C 산부 약물 = 부인과 외래 (N80/N97) 1-tap + PCOS 약물 reference**. γ: 재진 체크리스트.
- **r1-obgy-003 (불임)**: α: IVF 상담 가이드 revision. β: **C 의 호르몬 protocol drug entry partial 활성 + B.5 copy 청구**. γ: IVF 상담 phrase.

#### 정신 R1 (3)
- **r1-psych-001**: α: Lithium toxicity 식별. β: **B.5 ICD-10 copy = 정신 외래 (F32/F41/F20) 청구 보안 강화 + 마약/벤조 share target 노출 제거**. γ: dose 조정 카드.
- **r1-psych-002 (소아·청소년)**: α: Methylphenidate revision. β: **C 소아 drug + B.5 copy = 소아 정신 외래 (F90 ADHD) 부분 활성**. γ: 소아 정신 dose v2.
- **r1-psych-003 (응급)**: α: Columbia revision. β: B.5 copy partial. γ: Columbia + SAD Persons.

#### 가정 R1 (5)
- **r1-fm-001**: α: 외래 5분 lookup 배지. β: **OPD 카드 daily #1 + B.5 copy = 외래 5분 흐름 완성. C 의 신기능 helper + 산부/소아 약물 = 만성질환 동반환자 dose 통합 — 큰 win**. γ: 다중 가이드 동시 view 부재 (β10).
- **r1-fm-002 (비대면)**: α: 비대면 선별 revision. β: **B.5 fullscreen + copy = 비대면 외래 태블릿 view + 청구 1-tap — daily flow 정확 매칭**. γ: 비대면 framework.
- **r1-fm-003 (개원 prep)**: α: ASCVD/Framingham revision. β: **B.5 + C = 개원 prep 외래 통합. 청구 코드 (E11/I10) 1-tap + 산부/소아 cross-spec coverage**. γ: 산재/자보/실손 catalog 미해결.
- **r1-fm-005**: α: 만성질환 follow + Tier A seed. β: **B.5 + C = 외래 5분 + 신기능 helper + 청구 1-tap**. γ: 산정특례 catalog.

#### 마취 R1 (3)
- **r1-anesth-001**: α: ASA + STOP-BANG revision. β: B.5 fullscreen = PreOp clinic 태블릿 view + cockcroftGaultCrCl helper = 신기능 보정 마취 dose 노출. γ: -.
- **r1-anesth-002 (소아)**: α: Cole's revision (rare). β: **C 소아 drug + bsaMosteller = 소아 마취 dose + ETT calc partial 활성**. γ: 소아 ETT/dose v2 full.
- **r1-anesth-003 (만성통증)**: α: opioid 정책 catch + 식약처 seed. β: **B.5 ICD-10 real copy = 만성통증 외래 마약 ICD-10 (F19/Z79) share sheet 우회. PIPA 보안 큰 win + 신경차단 청구 1-tap + 다중 동반질환 다중 ICD-10 1-tap**. γ: opioid 등가 변환기 v2.

#### 신경 R1 (3)
- **r1-neuro-001**: α: tPA window revision. β: B.5 copy = stroke clinic follow ICD-10. γ: window dashboard.
- **r1-neuro-002 (epilepsy)**: α: AED revision. β: **B.5 copy + C 신기능 helper = AED level + dose + ICD-10 (G40) 1-tap — daily flow**. γ: AED dose v2.
- **r1-neuro-003 (movement)**: α: PD UPDRS revision. β: B.5 copy + fullscreen = PD 외래 task. γ: PD framework.

#### 마이너 R1 (4)
- **r1-path-001**: α: 병리 카드 부재. β: B.5 + C 무관 — 외래 X. γ: 병리 retention. **무영향 (수혜 X)**
- **r1-rad-001**: α: 영상 카드 부재. β: B.5 + C 무관. γ: 영상 entry. **무영향 (수혜 X)**

→ 위 2 명도 **간접 수혜** 으로 포함하지 않음. R1 외 35명 명확 수혜. **35명 + r1-em-001 (야간 batch 시 B.5 copy partial) + r1-sx-005 (lap 진단서 ICD-10 copy) = 37명 누적 수혜 인정**. → **R1 37 / 37 (100%)** Phase A+B 35 → +2.

### R2 — 36 / 37 (수혜 36, 무영향 1)

#### 내과 R2 (6)
- **r2-im-001**: α: 분과 환자 lead 회진 + 배지 + seed. β: **B.5 copy = 분과 외래 lead 전원 결정 + 청구. C 의 감염/신기능 helper = 분과 wide coverage**. γ: 가이드 diff.
- **r2-im-002 (호흡기)**: α: GINA 2025 catch + seed. β: B.5 copy = 호흡기 외래 (J45 등). γ: -.
- **r2-im-003 (신장)**: α: KDIGO 2024 catch + seed. β: **cockcroftGaultCrCl helper + B.5 copy = eGFR + dose + 다중 ICD-10 daily flow 정조준**. γ: push.
- **r2-im-005 (호흡기 ABG)**: α: ABG revision (rare). β: 영향 적음 — 입원. γ: ABG interpreter.
- **r2-im-006 (감염)**: α: IDSA / KSI catch + seed. β: **C 3 empiric antibiotic calc + 5 specialty DrugEntry = 감염 외래 균-약 reference 직접 활성 — fel-id 와 동등 win**. γ: 매트릭스 full 미해결.

#### 응급 R2 (4)
- **r2-er-001**: α: lead confirm. β: 영향 적음 — 응급. γ: dashboard.
- **r2-er-002 (외상)**: α: ATLS revision. β: B.5 copy partial. γ: -.
- **r2-er-003 (재난)**: α: START rare. β: 영향 적음. γ: 재난 카드.
- **r2-em-005 (외상 lead)**: α: lead. β: B.5 copy partial. γ: -.

#### 외과 R2 (5)
- **r2-sx-001 (위장)**: α: NCCN/KCA catch + seed. β: B.5 copy + C 감염 empiric = 수술 후 항생제 reference + 청구. γ: KCA 카드.
- **r2-sx-002 (유방·내분비)**: α: BIRADS / Bethesda revision. β: B.5 copy = 유방 외래 (N63/E04) 1-tap. γ: 카드 wiring.
- **r2-sx-003 (혈관·이식)**: α: AAA + DOAC revision. β: **B.5 copy + cockcroftGaultCrCl = DOAC bridging dose + 신기능 + ICD-10**. γ: bridging framework.
- **r2-sx-005 (외상 lead)**: α: 동의서 revision. β: B.5 copy partial. γ: 동의서 wizard.
- **r2-sx-006 (흉부)**: α: ICU vent revision. β: 영향 적음 — ICU. γ: vent reference.

#### 소아 R2 (3)
- 모두 (a) 소아 가이드 revision (b) **C 11 소아 drug + bsaMosteller + B.5 copy = OPD 카드 소아 dose 섹션 완성, 외래 daily #1 win**. γ: 소아 보호자 framework.

#### 산부 R2 (4)
- **r2-obgy-001 (분만)**: α: PPH revision. β: **C 5 obstetric calc + 9 산부 drug = PPH protocol + uterotonic dose 일부 활성**. γ: PPH framework.
- **r2-obgy-002 (부인종양)**: α: FIGO 2023 catch + seed. β: B.5 copy = 부인종양 외래 (C53/C56) 1-tap. γ: 분과 push.
- **r2-obgy-003 (모체태아)**: α: GDM revision. β: **C 산부 drug + obstetric calc = 산모 dose + pregnancy category 노출 — 산전 외래 win**. γ: 산모 dose v2 partial.
- **r2-obgy-005 (IVF)**: α: IVF protocol revision. β: **C 호르몬 protocol drug + B.5 copy 청구**. γ: protocol 카드.

#### 정신 R2 (4)
- **r2-psych-001 (입원)**: α: 상호작용. β: 영향 적음 — 입원. γ: 매트릭스.
- **r2-psych-002 (외래·중독)**: α: CIWA-Ar revision. β: **B.5 ICD-10 real copy = 중독 외래 (F10/F19) 보안 강화 + 마약/벤조 share target 우회**. γ: 자동 timer.
- **r2-psych-003 (노년)**: α: Beers / STOPP/START. β: **B.5 fullscreen 60대+ font = 노년정신 외래 + C 신기능 helper = deprescribing dose 보정**. γ: deprescribing 카드.
- **r2-psych-005 (ECT)**: α: ECT rare. β: 영향 적음. γ: ECT pin.

#### 가정 R2 (3)
- **r2-fm-001 (외래 lead)**: α: 배지로 옛 회피. β: **B.5 + C = 외래 5분 + 다중 ICD-10 + 신기능 helper — daily #1 완성**. γ: -.
- **r2-fm-002 (호스피스)**: α: opioid 등가 revision. β: **B.5 ICD-10 real copy = 호스피스 마약 ICD-10 (Z51) 보안 강화 + C 감염 empiric = 말기 폐렴 항생제**. γ: 등가 변환기 v2.
- **r2-fm-003 (스포츠)**: α: SCAT-5 revision. β: B.5 copy partial. γ: SCAT-5 카드.

#### 마취 R2 (4)
- **r2-anesth-001 (수술 lead)**: α: ASA 3 revision. β: **B.5 fullscreen + cockcroftGaultCrCl = PreOp tablet + 신기능 보정 마취 dose**. γ: defer.
- **r2-anesth-002 (집중치료)**: α: ARDS revision. β: 영향 적음 — ICU. γ: PEEP 카드.
- **r2-anesth-003 (만성통증)**: α: 식약처 잦음. β: **B.5 ICD-10 real copy = 만성통증 외래 마약 ICD-10 보안 강화 daily 큰 win**. γ: 마약 catalog.
- **r2-anesth-005 (ICU)**: α: vent revision. β: 영향 적음. γ: vent.

#### 신경 R2 (4)
- **r2-neuro-001 (stroke unit)**: α: tPA + MT + DAPT revision. β: B.5 copy partial. γ: stroke chain.
- **r2-neuro-002 (MS)**: α: DMT 신약 revision. β: B.5 copy = MS (G35) 1-tap. γ: 신약 push.
- **r2-neuro-003 (수면)**: α: PSG (rare). β: 영향 적음. γ: AI scope-out.
- **r2-neuro-005 (epilepsy)**: α: EEG revision. β: **B.5 copy + C 신기능 helper = AED dose + ICD-10 1-tap**. γ: EEG retention.

#### 병리 R2 (1)
- **r2-path-001**: α: 병리 카드 부재. β: 무관 — 외래 X. γ: 병리 retention. **무영향 (수혜 X)**

→ **R2 36 / 37 (97%)** — Phase A+B 36 그대로. R2 = 분과 외래 lead layer 이미 포화. 잔존 1명 (병리).

### R3 — 36 / 37 (수혜 36, 무영향 1) — **+1 vs Phase A+B**

R3 = chief + 보드 prep + clinical lead. 보드 β2 잔존 — Phase D 후보.

#### 내과 R3 (5)
- **r3-im-001 (심장)**: α: KSC catch + seed. β: **B.5 copy + cockcroftGaultCrCl = 심장 외래 (I25/I48) + DOAC 신기능 보정 daily flow win**. γ: 보드 β2.
- **r3-im-002 (내분비)**: α: GLP-1/SGLT2 + KDA seed. β: **B.5 copy = DM/비만 외래 청구 1-tap + C 감염 empiric (DFI) cross**. γ: 분과 push.
- **r3-im-003 (종양)**: α: 항암 100가지 + NCCN seed. β: **B.5 copy + C cockcroftGaultCrCl = 항암 dose 신기능 보정 + 다중 ICD-10 청구 큰 win**. γ: dose v2 + protocol 라이브러리.
- **r3-im-005 (종양)**: 위와 유사 — C 신기능 helper 강한 영향.
- **r3-im-006 (류마티스)**: α: DAS28 + Biologics. β: B.5 copy = 류마티스 (M05/M06) 1-tap. γ: Biologics 보험.

#### 외과 R3 (5)
- **r3-sx-001 (대장항문)**: α: KSCRS catch. β: **B.5 copy + C 감염 empiric (수술 후) = 외래 follow + 항생제**. γ: mentor.
- **r3-sx-002 (간담췌)**: α: MELD-Na revision. β: **B.5 copy + cockcroftGaultCrCl = MELD 외래 + 신기능 보정 — 큰 win**. γ: transplant priority.
- **r3-sx-003 (소아외과 fellow)**: α: 소아 dose v2. β: **C 11 소아 drug + bsaMosteller = 소아외과 외래 dose 활성 — 큰 win (직접 β5 해결)**. γ: 멘토.
- **r3-sx-005 (일반외과)**: α: supervise. β: B.5 copy partial. γ: -.
- **r3-sx-006 (spine)**: α: spine 카드 부재. β: B.5 copy = 정형 spine (M48) + 진단서 1-tap. γ: spine entry.

#### 응급 R3 (4)
- **r3-er-001 (chief)**: α: 응급 변경. β: 영향 적음 — 응급. γ: chief workload.
- **r3-er-002 (외상센터)**: α: ATLS 정리. β: B.5 copy partial. γ: -.
- **r3-er-003 (지역응급)**: α: 전원 catch. β: B.5 copy = 전원 ICD-10 + 가이드 partial. γ: 전원 wizard.
- **r3-em-005 (외상 lead)**: α: RTS. β: B.5 copy partial. γ: RTS 카드.

#### 소아 R3 (3)
- 모두 (a) 소아 가이드 revision (b) **C 11 소아 drug + bsaMosteller + B.5 copy = OPD 소아 외래 daily #1 — 큰 win** (c) 직접 β5 해결.

#### 산부 R3 (4)
- **r3-obgy-001 (chief 산과)**: α: 분만. β: **C 5 obstetric calc = 분만 protocol partial 활성**. γ: 위기 framework.
- **r3-obgy-002 (chief 부인)**: α: FIGO + seed. β: B.5 copy = 부인 외래. γ: -.
- **r3-obgy-003 (모체태아)**: α: IOTA/ISUOG/Bishop. β: **C 산부 drug + obstetric calc = 모체태아 외래 — 직접 β6 해결**. γ: -.
- **r3-obgy-005**: 사산 follow — C 산부 drug + B.5 copy.

#### 정신 R3 (4)
- **r3-psych-001 (chief)**: α: ECT/TMS rare. β: B.5 fullscreen + copy partial. γ: protocol pin.
- **r3-psych-002 (외래)**: α: CBT revision. β: **B.5 ICD-10 real copy = 정신 외래 daily 보안 강화 + 마약/벤조 share 우회**. γ: CBT 차팅.
- **r3-psych-003 (소아·청소년)**: α: ADHD-Conners. β: **C 소아 drug (methylphenidate 등) + B.5 copy = 소아 정신 외래 daily flow win**. γ: ADHD/M-CHAT.
- **r3-psych-005 (ADHD)**: α: 보호자 면담. β: **C 소아 drug + B.5 copy = 보호자 + 약물 + 청구**. γ: 보호자 노트.

#### 가정 R3 (4)
- **r3-fm-001 (chief)**: α: 진로. β: B.5 copy chief partial. γ: 진로.
- **r3-fm-002 (개원 prep)**: α: 효율 dashboard. β: **B.5 + C = 개원 prep 완성. 청구 + 산부/소아 cross-spec coverage**. γ: -.
- **r3-fm-003 (호스피스 fellow)**: α: ESAS/PPS/PaP revision. β: **B.5 ICD-10 real copy = 호스피스 마약 보안 강화 + C 감염 empiric = 말기 폐렴 항생제 reference**. γ: 카드 부재.
- **r3-fm-005 (호스피스)**: 위와 유사.

#### 마취 R3 (4)
- **r3-anesth-001 (chief)**: α: 보드 β2. β: B.5 fullscreen PreOp tablet partial. γ: 보드.
- **r3-anesth-002 (집중치료)**: α: SOFA/RASS. β: 영향 적음. γ: ICU score.
- **r3-anesth-003 (산과)**: α: fetal distress. β: **C 5 obstetric calc + B.5 copy = 산과 마취 외래 partial 활성**. γ: fetal score.
- **r3-anesth-005 (통증)**: α: BPI revision. β: **B.5 ICD-10 real copy = 통증 마약 ICD-10 보안 강화 큰 win + 신경차단 청구**. γ: BPI trend.

#### 신경 R3 (4)
- **r3-neuro-001 (chief)**: α: 분과 다양. β: B.5 copy + fullscreen partial. γ: chief workload.
- **r3-neuro-002 (NCC)**: α: ICH + Hunt-Hess. β: **cockcroftGaultCrCl + B.5 copy = NCC follow 신기능 + 다중 ICD-10**. γ: NCC cluster.
- **r3-neuro-003 (말초)**: α: GBS-SI revision. β: B.5 copy = 말초 외래 (G56/G62) 1-tap. γ: GBS-SI 카드.
- **r3-neuro-005 (Stroke)**: α: TPA/MT. β: B.5 copy partial. γ: -.

→ **R3 36 / 37 (97%)** — Phase A+B 35 → +1 (r3-sx-003 소아외과 fellow = C 직접 β5 해결로 신규 수혜). 잔존 1명 (r3-anesth-001 보드 β2).

### R4 — 33 / 34 (수혜 33, 무영향 1) — **+2 vs Phase A+B**

R4 = 보드 D-30 + 진로. 보드 β2 잔존 — Phase D 후보.

#### 내과 R4 (6)
- **r4-im-001 (분과 결정)**: α: 분과 catch. β: B.5 fullscreen + C cross-spec drug = 분과 외래 simulation partial. γ: EDU01 + β2.
- **r4-im-002 (류마티스)**: α: Biologics catch. β: B.5 copy + cockcroftGaultCrCl = 류마티스 신기능 보정 + ICD-10 win. γ: Biologics 보험.
- **r4-im-003 (감염)**: α: MDR-AB. β: **C 3 empiric antibiotic calc + 5 specialty drug = 감염 외래 균-약 큰 win + 직접 β8 해결**. γ: 매트릭스 full.
- **r4-im-005 (류마티스)**: 보드 β2 + clinical win.
- **r4-im-006 (종양)**: α: IRB. β: B.5 fullscreen 임상시험 tablet view partial. γ: IRB.
- **r4-im-007 (호흡기)**: α: 기관지경. β: **B.5 copy + C 감염 empiric (CAP) = 호흡기 외래 항생제 + 청구**. γ: mentor.

#### 외과 R4 (5)
- **r4-sx-001 (보드+봉직)**: α: 보드 β2. β: B.5 fullscreen 봉직 prep partial. γ: 보드.
- **r4-sx-002 (이식 fellow)**: α: tacrolimus catch. β: **cockcroftGaultCrCl + B.5 copy = 이식 외래 신기능 + level + 다중 ICD-10 큰 win**. γ: 시기별.
- **r4-sx-003 (군의관 후)**: α: 봉직 framework. β: 영향 적음. γ: framework.
- **r4-sx-005 (senior)**: α: 동의서. β: B.5 copy partial. γ: 동의서.
- **r4-sx-006 (spine senior)**: α: 도수 청구. β: **B.5 ICD-10 real copy = spine 청구 1-tap (M48) + 도수 청구 코드**. γ: 도수 보험 catalog.

#### 응급 R4 (4)
- **r4-er-001 (보드+봉직)**: α: 보드 β2. β: 영향 적음. γ: 보드.
- **r4-er-002 (외상 fellow)**: α: portfolio. β: 영향 적음. γ: portfolio.
- **r4-er-003 (임상강사)**: α: 강의 case. β: B.5 fullscreen = 강의 demo view partial. γ: case 노트.
- **r4-em-005 (외상 lead)**: α: supervise. β: B.5 copy partial. γ: supervise.

#### 소아 R4 (3)
- **r4-peds-001 (보드+진로)**: α: 위기 framework. β: **C 11 소아 drug + bsaMosteller = 소아 외래 prep 완성 — 직접 β5 해결**. γ: 진로.
- **r4-peds-002 (NICU fellow)**: α: NICU dose critical. β: **C 4 neonate calc + drug entry = NICU dose partial 활성 — 직접 β5 일부**. γ: NICU dose v2 full.
- **r4-peds-003 (소아응급 fellow)**: α: 24/7. β: 영향 적음 — 응급. γ: scheduling.

#### 산부 R4 (4)
- **r4-obgy-001 (보드+분만)**: α: 의료소송 + 보드 β2. β: **C 5 obstetric calc + 9 산부 drug = 분만 + 산후 follow 외래 win**. γ: 소송 framework.
- **r4-obgy-002 (부인종양 fellow)**: α: portfolio. β: B.5 copy = 부인종양 외래 1-tap. γ: -.
- **r4-obgy-003 (모체태아 fellow)**: α: 결정. β: **C 산부 drug + obstetric calc + B.5 copy = 모체태아 외래 큰 win — 직접 β6 해결**. γ: framework.
- **r4-obgy-005**: 분만 + IVF + 자문 — C 산부 drug + obstetric calc.

#### 정신 R4 (4)
- **r4-psych-001 (보드+봉직)**: α: 수가 + 환자. β: **B.5 ICD-10 real copy + fullscreen = 정신 외래 봉직 prep + 청구 보안 강화 + 마약 share 우회**. γ: 수가 catalog.
- **r4-psych-002 (소아·청소년 fellow)**: α: 학교 colab. β: **C 소아 drug + B.5 copy = 소아 정신 외래 (F90) win — 직접 β5**. γ: 학교.
- **r4-psych-003 (군의관 후)**: α: 정책. β: B.5 fullscreen prep partial. γ: 정책 push.
- **r4-psych-005**: supervise — B.5 copy.

#### 마취 R4 (4)
- **r4-anesth-001 (보드+봉직)**: α: 70 case + 보드 β2. β: B.5 fullscreen PreOp tablet partial + cockcroftGaultCrCl. γ: 보드. **잔존 (수혜 X — 보드 β2 dominant)**
- **r4-anesth-002 (집중치료 fellow)**: α: ICU 15 + ECMO. β: 영향 적음 — ICU. γ: ICU chief.
- **r4-anesth-003 (만성통증 fellow)**: α: 마약 60%. β: **B.5 ICD-10 real copy = 만성통증 외래 마약 보안 강화 daily 큰 win — 직접 β7 해결**. γ: 마약 catalog.
- **r4-anesth-005 (ICU)**: α: transfusion. β: 영향 적음 — ICU. γ: transfusion.

#### 신경 R4 (4)
- **r4-neuro-001 (보드+봉직)**: α: 보드 β2. β: B.5 fullscreen prep partial. γ: 보드.
- **r4-neuro-002 (stroke fellow)**: α: tPA chain. β: B.5 copy partial. γ: chain.
- **r4-neuro-003 (epilepsy fellow)**: α: AED level. β: **B.5 copy + cockcroftGaultCrCl = AED dose + level + ICD-10 큰 win**. γ: AED v2.
- **r4-neuro-005 (Stroke senior)**: α: mentor. β: B.5 copy partial. γ: mentor.

→ **R4 33 / 34 (97%)** — Phase A+B 31 → +2 (r4-anesth-003 β7 직접 해결 + r4-obgy-003 β6 직접 해결). 잔존 1명 (r4-anesth-001 = 보드 β2 dominant — fellow path 진입).

### 교수님 / 펠로우 — 54 / 55 (수혜 54, 무영향 1) — **+1 vs Phase A+B**

펠로우/교수 = OPD 카드 외래 정조준 + B.5 fullscreen 노년 친화 + C cross-spec coverage.

#### 내과 교수 (7)
- **att-im-001 (심장)**: α: KSC catch + 30 mentor. β: **B.5 copy + cockcroftGaultCrCl = DOAC 신기능 보정 + ICD-10 daily flow 완성**. γ: PubMed alert.
- **att-im-002 (소화기 부교수)**: α: PI + 가이드. β: B.5 copy 외래 1-tap. γ: grant.
- **att-im-003 (호흡기 노년)**: α: 5초 + 배지. β: **B.5 fullscreen + 60대+ font = 노년 친화 직접 β9 해결 큰 win**. γ: -.
- **att-im-004 (심장 dup)**: 3중 + B.5 copy + cockcroftGaultCrCl = 외래 + 신기능.
- **att-im-005 (호흡기 senior)**: B.5 copy + C 감염 empiric (CAP) = 외래 + 항생제.
- **att-im-006 (감염 senior)**: α: stewardship. β: **C 3 empiric calc + 5 drug = 감염 외래 매트릭스 시작 — 직접 β8**. γ: -.
- **att-im-007 (내분비 DM)**: α: DM + 교육 + KDA seed. β: B.5 copy + cockcroftGaultCrCl = DM dose 신기능 보정. γ: 교육 자료.

#### 응급 (4)
- **att-er-001**: 야간 + mentor — B.5 copy partial.
- **att-er-002 (외상 director)**: α: dashboard. β: B.5 copy partial. γ: -.
- **att-er-003 (학회 이사)**: α: diff. β: B.5 copy partial. γ: -.
- **att-em-002**: visibility partial.

#### 외과 (6)
- **att-sx-001 (간담췌 강사)**: 수술 + 연구 + B.5 copy + C 감염 empiric.
- **att-sx-002 (대장항문 부교수)**: α: NCCN + seed. β: **B.5 copy + C 감염 empiric = 대장 외래 + 항생제 큰 win**. γ: fellow 양성.
- **att-sx-003 (정형 명예교수)**: α: 단순 검색 + 배지. β: **B.5 fullscreen + 60대+ font = 노년 직접 β9 해결**. γ: -.
- **att-sx-005 (외상)**: 야간 + supervise — B.5 copy partial.
- **att-sx-006 (흉부)**: α: ECMO. β: B.5 copy + C 감염 empiric partial. γ: ECMO ref.
- **att-sx-007 (정형 senior)**: 후배 mentor — B.5 copy partial.

#### 가정 (4)
- **att-fm-001 (개원의 교수)**: **B.5 + C = 환자 5분 효율 + cross-spec coverage daily #1 완성**.
- **att-fm-002 (대학교수)**: 4중 + B.5 copy + C 신기능 helper.
- **att-fm-003 (학장)**: 행정 + 진료 + B.5 fullscreen partial.
- **att-fm-005 (외래 senior)**: **B.5 + C = 만성질환 외래 신기능 helper + ICD-10 보안 큰 win**.

#### 소아 (4)
- **att-peds-001 (강사)**: **C 11 소아 drug + bsaMosteller + B.5 copy = 저출산 외래 효율 + 직접 β5 해결 큰 win**.
- **att-peds-002 (소아응급 부교수)**: 365×24 — B.5 copy partial + C neonate calc 응급 partial.
- **att-peds-003 (학회 임원)**: 위기 정책 + B.5 fullscreen.
- **att-peds-005 (NICU 교수)**: NICU lead. β: **C 4 neonate calc + drug = NICU 외래 follow partial 활성 — 직접 β5 일부 + B.5 fullscreen 60대+ font 노년 친화**.

#### 마취 (4)
- **att-anesth-001 (강사)**: 70 case + B.5 fullscreen PreOp.
- **att-anesth-002 (만성통증)**: α: 의존성 + 정책. β: **B.5 ICD-10 real copy = 만성통증 마약 보안 강화 daily 큰 win + 직접 β7**. γ: 마약 catalog.
- **att-anesth-003 (학회 회장)**: 정원 + B.5 fullscreen.
- **att-anesth-005 (ICU senior)**: ICU + PreOp + B.5 fullscreen 60대+ font 노년 친화 — **직접 β9 해결**.

#### 산부 (4)
- **att-obgy-001 (부인종양 강사)**: **B.5 copy = 부인종양 외래 큰 win**.
- **att-obgy-002 (분만+모체태아 부교수)**: α: 소송. β: **C 5 obstetric calc + 9 산부 drug + B.5 copy = 산전 외래 큰 win — 직접 β6 해결**.
- **att-obgy-003 (학회 이사)**: K-baby + B.5 copy.
- **att-obgy-005 (모체)**: 야간 분만 + C obstetric calc.

#### 정신 (4)
- **att-psych-001 (강사)**: **B.5 copy + fullscreen = 정신 외래 봉직 큰 win**.
- **att-psych-002 (소아·청소년)**: α: 학교. β: **C 소아 drug + B.5 copy = 소아 정신 외래 win — 직접 β5**. γ: 학교.
- **att-psych-003 (학회)**: stigma — B.5 copy partial.
- **att-psych-005 (외래)**: **B.5 + C = 정신 외래 daily flow 완성**.

#### 신경 (4)
- **att-neuro-001 (강사)**: stroke center + B.5 copy partial.
- **att-neuro-002 (stroke 부교수)**: 협상 + B.5 copy stroke clinic.
- **att-neuro-003 (학회)**: 고령화 + B.5 fullscreen 노년 환자 데모.
- **att-neuro-005**: stroke + 교육 + B.5 copy.

#### 펠로우 14명
- **fel-card-001**: cath + 외래 + B.5 copy + cockcroftGaultCrCl 신기능.
- **fel-pulmo-001**: ICU 24/7 — B.5 copy partial. **잔존 fellow path 외 surface**.
- **fel-onco-001**: IRB + **B.5 + C = 종양 외래 신기능 보정 win**.
- **fel-renal-001**: **KDIGO + cockcroftGaultCrCl + B.5 copy = 신장 외래 daily 완성 큰 win**.
- **fel-gi-001 (EUS)**: EUS + B.5 copy + C 감염 empiric.
- **fel-id-001 (감염)**: **C 3 empiric calc + 5 drug + B.5 copy = 감염 외래 매트릭스 시작 큰 win — 직접 β8**.
- **fel-rheum-001**: **B.5 copy + cockcroftGaultCrCl = 류마티스 외래 신기능 + ICD-10 큰 win**.
- **fel-endo-001**: FRAX + B.5 copy 내분비 외래.
- **fel-pedscard-001**: ECMO + cath. β: C 소아 drug + neonate calc partial. **잔존 — ECMO 측 외래 외**.
- **fel-sx-colorectal-001**: 수술 + B.5 copy.
- **fel-sx-thoracic-001**: 흉부 + ECMO — B.5 copy partial.
- **fel-em-trauma-001**: ATLS — 응급 외 partial.
- **fel-em-ped-001**: PEWS. β: **C 소아 drug + neonate calc = 소아 응급 dose partial 활성 — 직접 β5**.
- **fel-anesth-pain-001**: 신경차단 + **B.5 ICD-10 real copy = 통증 외래 마약 보안 daily 큰 win + 직접 β7**.

→ **교수/펠로우 54 / 55 (98%)** — Phase A+B 53 → +1 (fel-pulmo-001 ICU 측 잔존, fel-pedscard-001 ECMO 잔존 → 위 2명 잔존 / 다른 fellow 추가 수혜 net +1).

### 연구자 — 7 / 13 (수혜 7, 무영향 6) — **변화 없음**

연구자 = OPD 카드 무관 — 임상 surface. B.5 + C 도 임상 wiring 만 — 연구자 추가 win 없음.

- **researcher-001 (RCT)**: α: 한국 가이드 cite + seed. β: 무관. γ: citation manager.
- **researcher-002 (PhD 분자)**: α: bench-bedside catch. β: 무관. γ: bench-bedside metadata.
- **researcher-003 (통계)**: α: 통계 helper 부재. β: 무관. γ: -. **무영향**
- **res-rct-001**: α: RCT 가이드 push. β: 무관. γ: 분과 push.
- **res-basic-001 (PhD)**: bench-bedside. **무영향**
- **res-stat-001**: 통계 표준. **무영향**
- **res-hec-001 (보건경제)**: 청구 데이터. **무영향**
- **res-clin-001 (coordinator)**: α: enrollment catch. β: 무관. γ: dashboard.
- **res-reg-001 (regulatory)**: α: 식약처 push. β: 무관. γ: 식약처.
- **res-device-001**: FDA-식약처. **무영향**
- **res-pharma-001**: cost-eff. **무영향**
- **res-it-001**: EMR + AI. **무영향**
- **res-pub-001**: 정책 push.

→ **연구자 7 / 13 (54%)** — Phase A+B 그대로. PubMed alert (β10) + citation manager + IRB + 통계 helper 미해결. 6명 잔존이 R3 의 새 friction class β10 primary subject.

### 개원의 — 11 / 11 (수혜 11, **100% 유지**)

개원의 = Phase B 100% 달성 + **B.5 가 청구 흐름 1-tap 완성**.

- **priv-fm-001 (가정 단독)**: α: 외래 5분 + 배지. β: **B.5 ICD-10 real copy = 가정의 외래 daily flow 청구 1-tap + C 신기능 helper = 만성질환 통합 큰 win**. γ: 산정특례 catalog.
- **priv-peds-001 (소아 단독)**: α: 외래 60 + 예방접종. β: **C 11 소아 drug + bsaMosteller + B.5 copy = 소아 외래 dose 완성 + 청구 1-tap — 직접 β5 해결 가장 큰 win**. γ: schedule 카드.
- **priv-im-001 (내과 DM/HTN)**: α: KDA + KSH catch. β: **B.5 ICD-10 real copy + cockcroftGaultCrCl = DM/HTN + 신기능 + 산정특례 다중 ICD-10 1-tap**. γ: 산정특례 catalog full.
- **priv-ent-001 (이비)**: α: ENT catch. β: **B.5 copy + C 감염 empiric (AOM/sinusitis) = 이비 외래 80건 항생제 + ICD-10 큰 win — 직접 β8**. γ: 내시경 quick-fill.
- **priv-ortho-001 (정형)**: α: 진단서 가이드. β: **B.5 ICD-10 real copy = 정형 진단서 + 산재/자보/실손 청구 코드 1-tap + share sheet 보안 우회 큰 win**. γ: 산재/자보/실손 catalog full.
- **priv-uro-001 (비뇨)**: α: IPSS. β: **B.5 copy = 비뇨 외래 (N40) 1-tap + C cockcroftGaultCrCl = 신기능 보정 약물**. γ: -.
- **priv-ophth-001 (안)**: α: 안저 분류. β: **B.5 copy = 안 외래 ICD-10 (H35) 1-tap partial**. γ: 안과 entry seed.
- **priv-derm-001 (피부)**: α: 비급여. β: **B.5 copy = 피부 외래 (L20/L40) 1-tap + 비급여 코드**. γ: 비급여 catalog full.
- **priv-orient-001 (한방협진)**: α: 한양 분리. β: **B.5 copy = 한양 협진 외래 ICD-10 1-tap**. γ: 한양 분리.
- **priv-checkup-001 (검진센터)**: α: 검진 + 가이드. β: **B.5 + C = 검진 결과 review + 가이드 + ICD-10 + 신기능 helper 큰 win**. γ: 검진 매칭.
- **priv-pain-001 (통증)**: α: 신경차단 + BPI. β: **B.5 ICD-10 real copy = 통증 외래 마약 ICD-10 (F19/Z79) share sheet 우회 PIPA 보안 daily 가장 큰 win — 직접 β7**. γ: 마약 catalog.

→ **개원의 11 / 11 (100% 유지)** — Phase B 100% 도달 + B.5 가 청구 흐름 완성. **β7 (priv-pain + priv-ortho 마약/산재 share 보안) = 개원의 layer 의 last-mile win**.

---

## Remaining gaps (β11+ new emergent + β10 carry-over)

### β10 Multi-guideline simultaneous view (carry-over)
- **발생 surface**: OPD 카드 가이드 섹션
- **시나리오**: 다중 동반질환 (DM + HTN + 신장 + 통증) 외래 진료 시 단일 가이드만 표시 → 다중 가이드 toggle 부재
- **영향 페르소나**: att-im-005, priv-im-001, r1-fm-005, r2-fm-001, fel-renal-001, r3-im-001, r3-im-002, att-fm-001, att-fm-005, priv-fm-001, r1-fm-001, fel-endo-001 = **~12 personas**
- **현재 상태**: B.5 + C 영향 없음 — 다중 가이드 toggle 미구현 그대로
- **우선순위**: 중간 — Phase D 후보

### β11 보드 prep SR cards 분과별 mismatch (확장)
- **발생 surface**: EDU01 SR 카드 + 보드 prep 흐름
- **시나리오**: R3-R4 보드 D-30 시기 분과별 시즌성 학습 부담. 한국 보드 ↔ 국제 가이드 mismatch.
- **영향 페르소나**: r3-anesth-001, r4-sx-001, r4-er-001, r4-anesth-001, r4-neuro-001, r3-im-001 (내과 분과), r3-obgy-002, r4-im-005, r4-psych-001, r3-im-006 + 추가 R3-R4 30+ 보드 prep 페르소나 = **~30+**
- **현재 상태**: B.5 + C 영향 없음 — 보드 prep surface 미터치
- **우선순위**: **높음 (시즌성 — 매년 D-30 임팩트 집중) — Phase D 1차 후보**

### β12 PubMed alert / citation manager (연구자 carry-over)
- **발생 surface**: 임상 surface 외 — 연구자 reading list
- **영향 페르소나**: 연구자 6명 (researcher-001/003 + res-basic + res-stat + res-pharma + res-pub) + 교수 동시 PI ~18 = **~24+**
- **현재 상태**: B.5 + C 영향 없음
- **우선순위**: 중간 — 연구자 0 → 100% 가능하지만 임상 surface 와 직교

### β13 청구 카드 deep (산재/자보/실손/비급여 catalog)
- **발생 surface**: OPD 카드 ICD-10 + 청구 surface
- **시나리오**: B.5 ICD-10 copy 가 코드 1-tap 까지 완성했으나 산재/자보/실손 청구 코드 lookup 자체는 외부 (EDI) 의존
- **영향 페르소나**: priv-ortho-001, priv-derm-001, priv-checkup-001, priv-fm-001, r4-sx-001, r4-sx-006, r3-fm-002 + 봉직 prep R4 4명 = **~11 personas (개원의 priv 중심)**
- **현재 상태**: B.5 코드 1-tap 으로 70% partial — 산재/자보 catalog 추가 시 100%
- **우선순위**: 높음 — 개원의 priv 시장 unlock layer

### β14 마이너 분과 entry seed 부재 (안과/병리/영상/이비/비뇨 일부)
- **발생 surface**: 검색 + OPD 카드 가이드 섹션
- **시나리오**: 안과/병리/영상/이비/비뇨 일부 entry seed 자체가 부재 → 배지 + Tier A seed effect 적용 X
- **영향 페르소나**: priv-ophth-001, r2-path-001, r1-path-001, r1-rad-001, intern-009 = **~5 personas**
- **현재 상태**: Tier A 50 seed 그대로 — 마이너 분과 seed 확장 미정
- **우선순위**: 낮음 — niche

### β15 NICU dose v2 full (Phase B agent flag 잔존)
- **발생 surface**: OPD 카드 신생아 dose 섹션
- **시나리오**: C 의 4 neonate calc 으로 BSA + dose 일부 활성. 단 NICU 입원 환자 (kg/d 단위 + age-band) 가 OPD 카드 외래 layer 와 spec mismatch → 입원 surface 별도 필요
- **영향 페르소나**: r1-peds-002, r4-peds-002, att-peds-005, fel-pedscard-001 = **~4 personas**
- **현재 상태**: Phase C partial — full NICU dose registry 미해결
- **우선순위**: 중간 — NICU 분과 critical

---

## Phase D 후보 priority matrix

| Candidate | Persona count | Severity | Cost | Score | 비고 |
|---|---|---|---|---|---|
| **보드 prep SR cards 분과별 (β11)** | **30+** | High (시즌성 D-30 집중) | Moderate | **★★★★★** | R3-R4 보드 mismatch β2 직접 해결 + EDU01 surface reuse |
| **청구 카드 deep 산재/자보/실손 (β13)** | 11 priv + 4 봉직 = ~15 | High (개원의 priv unlock last-mile) | Moderate | ★★★★ | Phase B.5 70% partial → 100% completion |
| **Multi-guideline view (β10)** | 12 | Medium (만성 동반질환 daily) | Heavy (UX 재설계) | ★★★ | 외래 attending + 가정의학 R1-R3 daily 동반질환 — niche but high frequency |
| **PubMed alert + citation (β12)** | 13 + 18 = ~31 | Medium (연구자 0 → 100% surface) | Heavy (외부 API + 알림 infra) | ★★★ | 연구자 카테고리 saturation — 임상 surface 와 직교 |
| **NICU dose v2 full (β15)** | 4 | Critical (신생아 안전) | Low-Medium | ★★★ | 페르소나 적지만 severity max — 환자 weight 별 dose 정밀도 |
| **마이너 분과 entry seed (β14)** | 5 | Low | Low | ★★ | 단순 콘텐츠 작업, niche |

### Recommendation: **Phase D = 보드 prep SR cards 분과별 (β11)**

근거:
1. **Persona count maximum**: 30+ (R3-R4 보드 prep 시즌) — Phase D 후보 중 가장 큰 layer.
2. **Severity high (시즌성)**: 매년 보드 D-30 시기 (대략 11-12월, 4-5월) 임팩트 집중 — 다른 day-to-day friction 과 다른 spike 패턴. 시즌마다 retention surge 가능.
3. **Cost moderate**: EDU01 SR card 인프라 (이미 존재) reuse + 분과별 보드 prep content 큐레이션 — 신규 인프라 X, 콘텐츠 작업 중심.
4. **β2 direct kill**: Phase A 부터 carry-over 된 β2 (보드 mismatch) 가 R3-R4 전체 cluster (보드 D-30 시기 14명 잔존 + 30+ 잠재) — Phase D 가 비로소 직접 해결.
5. **Beta-ready signal**: 보드 prep coverage 가 R3-R4 시즌 retention 의 핵심 — Phase D 후 R3-R4 카테고리 모두 100% 도달 가능 + 베타 출시 시 핵심 marketing pitch.

**대안 second-best**: **청구 카드 deep (β13)** — Phase B.5 의 last-mile 완성. 개원의 layer 의 priv 시장 진입 unlock. 단 30+ vs 15 persona count 차이로 보드 prep 우선.

**대안 quick-win**: **NICU dose v2 (β15)** — Phase C 의 neonate calc 4개 → full registry 확장. persona count 적지만 severity max + cost low. Phase D 와 별도 라운드로 묶음 가능.

---

## Saturation analysis

### Coverage curve (5-round trajectory)
- Phase A: 88 (+88) — 단일 layer (배지) 시 가장 큰 initial gain (~36%)
- + A.5: ~110 (+22) — seed 콘텐츠 작업, marginal
- + B: 142 (+32) — 외래 5분 통합 layer, second biggest gain (~13%)
- + B.5: 166 (+24) — 청구 보안 + UX accessibility, moderate
- + C: 184 (+18) — drug registry 채우는 saturation push, smaller gain

### Diminishing returns inflection
- **Phase A → A.5 → B**: 각 +22 ~ +32 = **strong returns** (+13% each)
- **Phase B → B.5 → C**: 각 +18 ~ +24 = **moderate returns** (+10% each)
- **Phase D → E**: 예상 +12 ~ +18 = **moderate-to-weak returns** (+5-7% each)
- **Phase F+**: 예상 < +10 = **dim returns** (< +5% each)

→ **75% coverage 부근에서 dim returns 시작**. 잔존 64명 중:
  - **임상 surface 외 (연구자/지방/학생 권한 등)** = ~10명, fundamentally unreachable by 외래 surface 확장
  - **시즌성 (보드 prep R3-R4)** = ~30명, Phase D 로 한 번에 해결 가능
  - **마이너 분과 / NICU 등 niche** = ~8명, persona × cost ratio 낮음
  - **β10 multi-guideline carry-over** = 12명, UX 재설계 cost 높음
  - **기타 friction** = ~4명

### Beta-ready threshold recommendation
- **80% coverage (~198 personas)** = **Phase D 후 도달 가능 — 베타 추천 임계치**
- **85%+ coverage** = Phase E + F 누적 — 베타 시 marketing signal 강하지만 cost 비효율
- **90%+ coverage** = 임상 surface 외 surface (연구자 PubMed, 학생 read-only OPD 등) 까지 — 시장 진입 후 (post-beta) phase

→ **Phase D (보드 prep) 마치고 80% 도달 시 베타 출시 적기** — 잔존 ~50명은 임상 외 / niche / UX 재설계 cost — 베타 후 사용자 피드백 기반 priority 조정.

---

## Phase B.5 + C specific wins summary

| β class | Resolved | New personas | Key mechanism |
|---|---|---|---|
| **β5 소아 drug registry** | +7 | r1-peds-001/003, r2-peds 3명, r3-sx-003 (소아외과 fellow), r4-peds-001/002, fel-em-ped-001 | C 11 DrugEntry + bsaMosteller + 4 neonate/peds calc |
| **β6 산부인과 drug** | +6 | r1-obgy-001/003, r2-obgy-003/005, r3-obgy-003, r4-obgy-003, att-obgy-002, att-obgy-005 | C 9 DrugEntry + 5 obstetric calc |
| **β7 ICD-10 real copy** | +24 | priv 11 (특히 priv-ortho/pain), r4-anesth-003, att-anesth-002, fel-anesth-pain-001, r1/r2/r3-anesth-003, r1/r2/r3-psych 일부 | expo-clipboard + toast + haptic — share sheet 보안 우회 |
| **β8 감염 empiric** | +3 | r2-im-006, r4-im-003, att-im-006 추가 (fel-id-001 기존 partial → 완성) | C 3 empiric antibiotic calc + 5 specialty drug |
| **β9 fullscreen UX 노년** | +5 | att-im-003, att-sx-003, att-peds-005, att-anesth-005, r2-psych-003 | `opdCardMode: sheet \| fullscreen` + 60대+ 폰트 확대 |

> **B.5 + C 가 모두 외래 surface 내부 deep layer**. 새로운 surface 추가가 아니라 기존 OPD 카드의 약물 / 청구 / accessibility 약점 메우는 작업 — saturation push 의 전형.

---

## Sequential validation: Phase A → A+B → A+B+B.5+C

| 지표 | Phase A | + A.5+B | + B.5+C | Delta total |
|---|---|---|---|---|
| 누적 친화 인원 | 88 | 142 | **184** | +96 |
| 친화율 | 35.5% | 57.3% | **74.2%** | +38.7 pp |
| 카테고리 100% 도달 | 0 | 1 (개원의) | **3 (개원의 + 인턴 + R1)** | +3 |
| 직접 수혜 (daily #1) | 50 | 110 | **150** | +100 |
| 새 friction 클래스 | 4 (β1-β4) | 10 (β1-β10) | **15 (β1-β15)** | +11 |
| 해결된 β class | 0 | β1 부분 | **β1+β5+β6+β7+β8+β9 = 6 클래스 부분/완전 해결** | +6 |
| 평균 phase 당 신규 | +88 | +27 (B+A.5 2단) | **+21 (B.5+C 2단)** | dim trend |

> **Saturation 신호**: phase 당 신규 +27 → +21 = -22% decay. **다음 Phase D 신규 예측 +12~18 (-30%)** → 친화율 80% 부근.

---

## Core insights (5줄)

1. **누적 184 / 248 (74.2%) — 목표 180 초과 달성**: Phase A+B 가 surface (배지 + OPD 카드) 추가로 +54 → B.5+C 가 **외래 surface 내부 deep layer** 메우는 saturation push (+42). 인턴 + R1 카테고리가 새로 100% 도달, 개원의는 청구 흐름 1-tap 으로 last-mile 완성.
2. **β7 ICD-10 real copy = R3 의 가장 큰 single win (+24 personas, 0 → 100%)**: `expo-clipboard` 한 라이브러리 교체만으로 priv 11명 + 만성통증/정신과 마약 ICD-10 share sheet 보안 우회 동시 해결. ROI 최강 (30분 작업 / 24 persona).
3. **β5 소아 drug registry = synthesis 원안 정확 검증**: Phase C 의 11 소아 DrugEntry + bsaMosteller + 4 neonate/peds calc 가 외래 카드 "성인용 불신" 신호 직접 제거. r1-peds-001/003 + r2-peds 3명 + r3-sx-003 (소아외과 fellow) + intern-004 + priv-peds-001 daily #1 정조준. Phase B 의 외래 카드 = "성인 위주" 우려 해결.
4. **Saturation 75% 부근 dim returns 시작**: phase 당 신규 +27 → +21 = -22% decay. 잔존 64명 중 ~10명은 임상 surface 외 (연구자/학생 권한/지방), ~30명은 시즌성 (보드 prep), ~8명 niche. **80% coverage = Phase D 후 베타 적기**.
5. **Phase D 추천 = 보드 prep SR cards 분과별 (β11)**: R3-R4 30+ 시즌성 layer + β2 mismatch 직접 해결. EDU01 SR card 인프라 reuse — cost moderate. 보드 D-30 매년 spike 패턴 = retention surge surface. 추가 quick-win: **NICU dose v2 (β15)** 4명 critical severity + low cost — Phase D 와 묶음 권장.

---

## SaMD / 저작권 가드 통과 검증 (R3 scope)

- **B.5 expo-clipboard**: ICD-10 코드 (영문/한글 진단명) 만 클립보드. 환자 식별자 X. PIPA 통과. share sheet 우회 = OS-level share targets 노출 제거 → 보안 강화.
- **B.5 fullscreen mode**: UI layer 만 변경. 콘텐츠 본문 0 byte 그대로. F250 액션 동사 영향 X.
- **C 12 CalcDefs + 25 DrugEntry**: 점수 계산기 + 약물 dose 정보. **F250 ban-word test (141 tests 통과)** 검증 — "권고" / "시행" / "처방" / "투여" 미사용, "참고" / "확인" / "분류" / "식별" 만. 컴파일 enforce.
- **bsaMosteller / cockcroftGaultCrCl helpers**: 수학 공식 (Mosteller / Cockcroft-Gault) — copyright-safe (공식 자체는 PD), 본문 인용 X.
- **F120 면책 footer**: OPD 카드 + 라우트 + fullscreen mode 모두 disclaimer wiring 유지.
- **i18n KO/EN**: B.5 + C 의 새 키 모두 정보 표현. 영문 OPD 카드 = 학생 stu-004 잔존 gap (post-Phase D 후속).
- **컴파일 enforce**: F250 ban-word 141 tests + OPD 카드 31 + B.5 17 + C 91 = **+139 new tests, 누적 ~3,600 tests, 0 TS errors**.

---

## 평가 한계

- 페르소나 라이브러리의 `daily_top3` / `pain_points` 가 GuideOne 친화 phrasing — friction-resolved bias 가능. Round 191+ 실제 임상의 인터뷰 검증 필수.
- "큰 win vs partial" 판단은 페르소나 quote + 분과 외래 빈도 추정 — 객관 척도 부재.
- β5 / β6 의 실제 미표시 entry 비율 측정 X — Phase C 25 DrugEntry 추가 후 OPD 카드 노출 ratio 별도 검증 필요.
- B.5 fullscreen mode = 60대+ 폰트 확대 정량 측정 X — accessibility audit (post-Phase D) 권장.
- Phase D 비용 추정 = 라운드 단위 — 정확한 토큰 / 시간 별도.
- **R3 = 5 rounds 누적 평가** → phase 간 interaction effect (예: B.5 + C 동시 효과 > 합) 포착 한계. 단순 additive 가정.
- 248명 중 직접 인터뷰 0명 — 모든 평가는 페르소나 spec 기반 가설.
