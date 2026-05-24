# 페르소나 248명 daily-life impact 시뮬레이션 — R195

> Generated 2026-05-20. Source: `content/personas/library.json` (248 personas), `features.json` (76 features across feature / DS / KR / ClinRef / ops / R122 / R123 buckets).
> 각 평가는 (a) 트리거 시점 (b) Task 대체 (c) Friction (d) Risk 의 4축으로 60–100 단어 압축. F250 SaMD 가드 (액션 동사 ban + 정보 표현만) 인지하에 평가.
> Companion to `docs/persona-verification.md` (per-feature × 5-persona verification log). This document is **cross-feature × all-persona aggregation**.

---

## 요약 (어그리게이션)

- **총 페르소나**: 248 (라이브러리 전체 커버)
- **카테고리 커버**: 실습생 11 / 인턴 13 / R1 37 / R2 37 / R3 37 / R4 34 / 교수님·펠로우 55 / 연구자 13 / 개원의 11
- **분과 커버**: 9 major 분과 (내·외·소·산·정·신·응급·가정·마취) × 4 연차 + 마이너 (병리·영상·재활·이비·안·비뇨·성형) + 펠로우 14 sub + 개원 7 specialty + 연구자 13 type

### 가장 자주 등장한 pain points (top 10)

| Rank | Pain point | 등장 # | 핵심 페르소나 |
|---|---|---|---|
| 1 | **약물 dose 계산 + 신/간/체중 보정** (특히 소아 · 항생제 · 마취 · 항암 · AED · opioid 등가) | 80+ | r1-peds-001 · r2-anesth-002 · r3-im-003 · priv-peds-001 |
| 2 | **외래 3–5 분 환자 동안 가이드라인 + 처방 + 메모 + 보험 동시** | 60+ | r1-fm-001 · r2-fm-001 · priv-fm-001 · att-im-002 |
| 3 | **점수 계산 + cutoff 해석** (NIHSS · CHA2DS2-VASc · ASA · MELD · PECARN · BPI · Bishop · CIWA …) | 55+ | r1-er-001 · r2-anesth-001 · r3-sx-002 · intern-001 |
| 4 | **가이드라인 개정 push 알람** (KDA, KDIGO, GINA, NCCN, FIGO 등 분과별 신가이드라인 변경 follow) | 45+ | r1-im-005 · r2-im-003 · r4-im-002 · priv-im-001 |
| 5 | **노트 / 동의서 / 진단서 양식 자동 채우기** (progress note 30 건/일 · 수술 동의서 · 진단서) | 40+ | intern-002 · r1-sx-001 · intern-003 · priv-ortho-001 |
| 6 | **보드 prep + clinical lead 양립** (R3 chief · R4 보드 D-30) | 38+ | r3-im-001 · r4-anesth-001 · r3-er-001 · r4-er-001 |
| 7 | **분과 fellow 자리 · 봉직 · 개원 결정 framework** (R3-R4 진로) | 30+ | r3-fm-001 · r4-sx-003 · r4-obgy-001 · r3-fm-002 |
| 8 | **보험 / 심평원 청구 코드 + 산재 / 자보 / 실손 양식** | 28+ | priv-ortho-001 · r1-fm-003 · r4-im-002 · att-fm-001 |
| 9 | **야간 응급 + 다중 환자 priority 결정 + 분과 콜** | 25+ | r1-er-001 · r2-er-001 · r3-er-003 · att-er-001 |
| 10 | **R1 mentor 시간 + 자료 공유 + 후배 진도 가시성** | 22+ | r2-im-001 · r3-im-002 · att-em-002 · r4-em-005 |

### Underserved 카테고리

1. **소아 / 신생아 / NICU** (r1-peds-002 · r4-peds-002 · att-peds-002 · priv-peds-001 등 18 명) — 체중·BSA·신생아별 dose 계산기가 v2 deferred. 가장 절박한데 현 GuideOne 에서 가장 미흡.
2. **개원의 (11 명) + 만성질환 외래 봉직 가정의학과 R3** — 보험 청구 카드 (F040/F041) 가 있지만 산재·자보·비급여·실손 카탈로그가 없음.
3. **연구자 (13 명)** — PubMed alert / citation manager / IRB builder 가 features.json 에 없음 (Round 109+ planned 만 있고 실체 없음).
4. **R3 chief / R4 보드 prep 직전** (30 명) — 분과별 보드 prep 카드 EDU01 이 한국 보드 시험 분과 맞춤이 아니라 KMLE / Anki 패턴 기반.
5. **노년 환자 진료** (att-im-003 · r2-psych-003) — 디지털 도구 단순성 요구가 강한데 현 UI 가 정보 밀도 위주.
6. **마이너 rotation 인턴 13명** — 안과/이비/비뇨/재활은 분과 점수·가이드라인 카드 자체가 적음.

### 가장 자주 요청된 missing features (top 10, persona × impact 가중)

| Rank | Feature | 요청 페르소나 # | 솔러블 |
|---|---|---|---|
| 1 | **소아 체중·BSA 자동 약물 dose 계산기 (v2)** | 30+ | high (C2 확장) |
| 2 | **가이드라인 개정 push 알림** (F080 false, 분과 구독 형식) | 45+ | high |
| 3 | **외래 5분 quick-card (1 환자 = 가이드+약물+코드+메모 한 화면)** | 60+ | medium (F340 일부, but 통합 부족) |
| 4 | **노트 템플릿 라이브러리** (progress / 동의서 / 진단서 / SOAP) | 40+ | medium |
| 5 | **보드 prep 분과별 SR 카드 (한국 보드 시험 기준)** | 38+ | medium (EDU01 확장) |
| 6 | **분과 보험 카드** (산재·자보·실손·비급여 카탈로그 + 코드) | 28+ | high |
| 7 | **opioid 등가 변환기** (Morphine → Fentanyl → Oxycodone) | 12+ | high (C2 확장) |
| 8 | **PubMed alert + citation manager** (연구자 + 임상강사) | 18+ | medium (3rd party + deep link) |
| 9 | **mentor dashboard** (R1-R2 진도 + 회진 supervise) | 22+ | medium |
| 10 | **재진 follow-up 자동 리마인더** (F230 강화 + 환자별 trend 그래프) | 18+ | medium |

### Friction surface 별 분포

| Surface | 페르소나 # | 비고 |
|---|---|---|
| **검색** (F210 / F010 / F011) | 248 (전원) | UX 만족도 ↑, but speed (5초 룰) 미흡, 한·영 mixed 검색 어려움 |
| **약물 dose** (C2) | 95 | 소아 / 항암 / NICU / opioid 등가 v2 deferred → 가장 큰 gap |
| **점수 계산기** (F030 / F250) | 75 | 30 개 list 있지만 분과별 누락 (예: GBS-SI, MELD-Na, ICH score, RTS, START triage, FRAX, DAS28) |
| **회진 / 차팅** (HM02-04 · RD01 · CR04 · F500) | 50 | Rounds Mode 잘 wired but 일일 progress note bulk-fill 부재 |
| **학습 / SR** (EDU01 / EDU02 / EN01) | 35 | 학생 중심 — 보드 분과별 미흡 |
| **보험** (F040 / F041 / F042) | 28 | 약 / 검사 보험 카드 있지만 산재·자보·실손·비급여 없음 |
| **노트 / 양식** (F500 · 노트 템플릿) | 40 | F500 discharge summary 있지만 progress / 동의서 / 진단서 미흡 |
| **paging / mentor / mentor dashboard** (PG01 · PG02 · HM03) | 22 | 회진 paging 있지만 R-진도 / 자료공유 부재 |
| **personal library** (F501) | 25 | R191 신기능 — 학회 자료/펠로우 인터뷰 자료 archive 강력 효용 |
| **연구 / PubMed / 통계** | 18 | features.json 에 실체 X — 외부 deep link 만 |

---

## Persona-by-persona 평가

### 실습생 — 11명

- **stu-001 (본과3)**: (a) 회진 동행 중 선배 R1 이 "이 환자 봐달라" 던질 때 5초 lookup. (b) 야마 PDF + KMLE 강의 + 동기 카톡 단편 lookup 을 GuideOne 검색 + EDU01 SR 로 대체. (c) Friction: 진단명 모를 때 증상 → 가이드 reverse-lookup 부재, SOAP 노트 템플릿이 학생 권한에 없음. (d) Risk: 학생 권한 (HM01 visitor) 으로 임상정보 너무 노출되면 보호자 항의 가능. 진단 권고 회피 (F250) 확실.
- **stu-002 (본과4 KMLE)**: (a) 마이너 rotation 새벽 자습 + KMLE 모의고사 시간. (b) 야마 PDF + 이전 합격생 카톡 + UpToDate visitor 모드 대체. (c) Friction: KMLE 모의고사 (R109+ planned) 실체 없음, OSCE 시뮬도 placeholder. (d) Risk: KMLE 기출 ↔ 한국 가이드 mismatch 시 학생 혼선 — 출처 표시 (F210 citation-pinned) 가 critical.
- **stu-003 (재수생)**: (a) 매일 아침 SR 카드 review + 분과별 약점 진단. (b) Anki + 야마 노트 + 동기 + 학원 자료 대체. (c) Friction: EDU01 FSRS 잘 작동하지만 분과별 정답률 stats (요청한 feature) 가 없음 — 자신의 약점 시각화 부재. (d) Risk: 재수생 = retention 절박, streak 끊기면 motivation 붕괴.
- **stu-004 (본3 외국교)**: (a) USMLE Step1 prep + 한국 임상지침 비교. (b) UpToDate + AMBOSS + 야마 영문 자료. (c) Friction: F011 영어 검색 있지만 한국 가이드라인 자체 영문 본문 0 — citation 만 영어. F021 한/영 toggle 도 영문 본문 부재. (d) Risk: 영문 콘텐츠 없는데 영어 페르소나 onboarding 시 신뢰 손상.
- **stu-005 (졸업1년차 재수)**: (a) KMLE 기출 1일 4시간 + SR 카드 retention. (b) Anki AnKing + 야마 PDF 반복. (c) Friction: 분과별 retention 그래프 없음, 스터디 그룹 공유 없음. (d) Risk: 1년 retention 안 되면 합격 X — UX 안정성 critical.
- **stu-006 (본4 의전원)**: (a) 서브실습 + 인턴 매칭 prep. (b) 동기 카톡 + 학원 매칭 정보. (c) Friction: 매칭 정보 + 커뮤니티 부재. (d) Risk: 의전원 retention slow — SR 카드 spacing 조정 옵션 부재.
- **stu-007 (본4 휴학)**: (a) 복학 prep + 임상감 유지. (b) UpToDate + 동기 + 자원봉사. (c) Friction: 휴학 모드 (light cadence) 없음. (d) Risk: Re-onboarding 시 SR backlog 폭발.
- **stu-008 (본3 PBL)**: (a) PBL 케이스 토론 전 가이드 lookup. (b) PubMed + 한국 가이드 직접 검색. (c) Friction: 한국 ↔ 국제 가이드 비교 화면 없음. (d) Risk: PBL 발표 시 출처 모호하면 교수 지적.
- **stu-009 (본4 박사과정 병행)**: (a) 임상실습 + lab meeting 사이 가이드 alert. (b) PubMed alert + reading list. (c) Friction: 가이드 변경 push (F080) false. (d) Risk: 연구 ↔ 임상 동기화 부재.
- **stu-010 (지방 본3)**: (a) 지방 종합병원 실습 중 교수 자문 부재 보충. (b) 야마 카톡방 + 학회 사이트 직접 검색. (c) Friction: 커뮤니티 없음. (d) Risk: 지방 의대 정보 격차 — GuideOne 이 메우는 역할 부재.
- **stu-011 (본4 스터디 lead)**: (a) 스터디 자료 공유 + 후배 멘토링. (b) Notion + 카톡 + 야마 공유. (c) Friction: 자료 공유 / 후배 진도 추적 없음. (d) Risk: lead 의 시간 낭비.

### 인턴 — 13명

- **intern-001 (ER 1개월차)**: (a) 새벽 3시 STEMI 콜 받은 직후 5초 lookup. (b) UpToDate 모바일 + 시니어 카톡 + 학회 PDF. (c) Friction: D2B target 1-pager 의 deep link 정확도 의존 (665 entries), 노티 phrase 빠른 채우기 없음. (d) Risk: PHI 입력 유혹 — alias guard 로 PIPA 보호 되어야.
- **intern-002 (내과 ward 3개월차)**: (a) 회진 후 progress note 30건/일 작성 시간. (b) 손글씨 노트 → EMR 옮기는 데 1시간. (c) Friction: progress note bulk-fill 템플릿 없음. F500 discharge 만 있고 daily progress 부재. (d) Risk: EMR copy-paste error.
- **intern-003 (외과 ward 5개월차)**: (a) 수술 동의서 5건/주 작성 직전. (b) 시니어 양식 카톡 + 한글 파일 복사. (c) Friction: 외과 동의서 양식 라이브러리 없음. (d) Risk: 합병증 항목 누락 시 소송 risk.
- **intern-004 (소아 rotation)**: (a) 소아 환자 약물 처방 직전. (b) 손계산 + KPS 책. (c) Friction: 소아 dose 계산기 v2 deferred. (d) Risk: 체중별 dose 실수 = 환자 위험.
- **intern-005 (산부인과)**: (a) 야간 분만실 콜 직후. (b) KSGOG 사이트 직접 검색. (c) Friction: 분만실 야간 mode 없음, 산과 1-pager 부족. (d) Risk: 분만 결정 지연.
- **intern-006 (마취과)**: (a) PreOp 30분 안에 ASA + STOP-BANG. (b) 시니어 양식 카톡. (c) Friction: PreOp checklist 1-tap chip 없음. (d) Risk: 평가 누락 → 수술 cancel.
- **intern-007 (정신과)**: (a) 약물 상호작용 review 시. (b) DUR 사이트. (c) Friction: 정신과 약물 상호작용 매트릭스 없음. (d) Risk: 상호작용 miss → 부작용.
- **intern-008 (신경과)**: (a) Stroke 환자 도착 직후 4.5h window. (b) NIHSS 계산기 사이트 + 카톡. (c) Friction: window 시간 dashboard 부재. (d) Risk: tPA 시간 지연.
- **intern-009 (안과)**: (a) 외래 진단 보조 시. (b) 안과 atlas 책. (c) Friction: 안과 reference 카드 부재. (d) Risk: 분류 오류.
- **intern-010 (이비인후과)**: (a) OPD 진단 보조. (b) atlas + 시니어. (c) Friction: 이비 가이드 카드 적음. (d) Risk: 분류 오류.
- **intern-011 (비뇨기과)**: (a) 외래 IPSS 평가. (b) 종이 IPSS. (c) Friction: IPSS 자동 점수 → SR 카드 wiring 있지만 외래 5분 통합 부재. (d) Risk: 점수 입력 오류.
- **intern-012 (성형외과)**: (a) 외상 봉합 직전. (b) 술기 atlas. (c) Friction: 봉합 술기 카드 부재. (d) Risk: 흉터 분류 오류.
- **intern-013 (재활)**: (a) FIM 평가 시. (b) 종이 FIM. (c) Friction: FIM 계산기 부재. (d) Risk: 점수 오류 → 보험 청구 오류.

### R1 — 37명 (분과별)

#### 내과 R1 (5명)

- **r1-im-001 (내과 R1)**: (a) attending 부재 시 약물 dose adjust 결정 직전. (b) UpToDate + 교수 카톡. (c) Friction: 신기능 자동 보정 카드 (Cockcroft-Gault → dose 표) 있지만 약물 list 부족, 분과 R1 mentor 자료 없음. (d) Risk: dose error.
- **r1-im-002 (내과 R1 GI 지망)**: (a) GIB 응급실 콜 직후. (b) Rockall/GBS 사이트. (c) Friction: GBS · Rockall 점수 카드 F250 list 에 있는지 미확인, octreotide dose 잘 fix됨. (d) Risk: 점수 잘못 → 입원/외래 분류 오류.
- **r1-im-003 (내과 R1 호흡기)**: (a) 폐렴 환자 admission 결정 시. (b) CURB-65 사이트 + KATRD PDF. (c) Friction: CURB-65 vs PSI cutoff 비교 화면 부재. (d) Risk: Class III/IV 경계 환자 분류 오류.
- **r1-im-005 (신장 R1)**: (a) KDIGO 가이드 변경 후 외래 적용. (b) KSN 사이트 + 동기 카톡. (c) Friction: KDIGO 2024 변경 push 없음. (d) Risk: 구가이드 적용 → 부적절 처방.

#### 응급의학과 R1 (3명)

- **r1-er-001 (응급 R1)**: (a) 새벽 5시 STEMI + sepsis + 외상 동시. (b) UpToDate + 시니어. (c) Friction: 다중 환자 priority dashboard 부재 — 회진 mode 가 응급실 multi-patient 에 맞지 않음. (d) Risk: priority 오류 → mortality.
- **r1-er-002 (소아 응급)**: (a) 소아 응급 dose 계산 매번. (b) 손계산 + 카드. (c) Friction: 소아 dose v2 deferred = 가장 큰 gap. (d) Risk: 체중 오류 → overdose.
- **r1-er-003 (외상 senior)**: (a) GCS 8 환자 RSI 결정 5분. (b) ATLS 카드. (c) Friction: RSI dose + tube size combined view 부재. (d) Risk: tube size 오류 → 호흡곤란.

#### 외과 R1 (3명)

- **r1-sx-001 (외과 R1)**: (a) 수술 동의서 매주 7-10건. (b) 시니어 양식 + 한글 복사. (c) Friction: 동의서 wizard 부재 (F500 discharge 만). (d) Risk: 합병증 누락 → 소송.
- **r1-sx-002 (소아외과)**: (a) 소아 fluid 421 rule 계산 매번. (b) 종이. (c) Friction: maint_fluid_421 계산기 list 에 명시 안됨. (d) Risk: fluid 오류 → 신장 부담.
- **r1-sx-003 (정형 지망)**: (a) Ottawa ankle 결정 매일. (b) 사이트. (c) Friction: Ottawa/NEXUS 카드 wiring 잘 됨, 분과 R1 대기 안내 없음. (d) Risk: 오버 X-ray.

#### 소아청소년과 R1 (3명)

- **r1-peds-001**: (a) 체중 7kg 발열 환아 workup 결정. (b) PECARN 사이트. (c) Friction: PECARN 카드 있지만 workup 결정 chain 없음. (d) Risk: 발열 영아 missed sepsis.
- **r1-peds-002 (NICU)**: (a) 30주 미숙아 dose 매번. (b) 손계산. (c) Friction: NICU dose v2 deferred — critical gap. (d) Risk: 신생아 overdose.
- **r1-peds-003 (외래+응급)**: (a) 외래 5분 환자 + 예방접종 schedule. (b) KPS 사이트. (c) Friction: 예방접종 schedule reference 카드 부재. (d) Risk: schedule miss.

#### 산부인과 R1 (3명)

- **r1-obgy-001**: (a) BP 160/110 산모 magnesium 결정. (b) KSGOG. (c) Friction: preeclampsia score + magnesium dose 통합 화면 없음. (d) Risk: dose error.
- **r1-obgy-002 (부인과)**: (a) PCOS 재진 차팅. (b) Word 양식. (c) Friction: 재진 체크리스트 (F230) 있지만 부인과 specific 없음. (d) Risk: phrase 누락.
- **r1-obgy-003 (불임)**: (a) IVF 환자 상담 30분. (b) 종이 상담지. (c) Friction: 상담 phrase 라이브러리 없음. (d) Risk: 환자 만족도 ↓.

#### 정신과 R1 (3명)

- **r1-psych-001**: (a) Lithium toxicity 결정 시. (b) DSM-5 + 동기. (c) Friction: lithium level + dose 조정 카드 없음 (C2 deferred). (d) Risk: toxicity 처치 지연.
- **r1-psych-002 (소아·청소년)**: (a) Methylphenidate 청소년 dose. (b) 손계산. (c) Friction: 소아 정신과 약물 dose v2. (d) Risk: dose error.
- **r1-psych-003 (응급 정신)**: (a) Acute psychosis 5분 결정. (b) 시니어 카톡. (c) Friction: Columbia Suicide Severity 카드 있는지 미확인. (d) Risk: 환자/가족 분쟁.

#### 가정의학과 R1 (3+2명)

- **r1-fm-001**: (a) 외래 5분 환자. (b) UpToDate. (c) Friction: 5분 외래 1탭 카드 (F340) 있지만 보험 코드 + 처방 + 메모 통합 부재. (d) Risk: 시간 부족 → 가이드 무시.
- **r1-fm-002 (비대면)**: (a) 비대면 환자 선별. (b) 종이 checklist. (c) Friction: 비대면 적정성 결정 framework 부재. (d) Risk: 비대면 부적정 환자 → 의료사고.
- **r1-fm-003 (개원 prep)**: (a) 만성질환 follow + 청구. (b) 심평원 사이트. (c) Friction: ASCVD/Framingham score 외래 1-tap 부재. (d) Risk: 청구 오류 → 환수.
- **r1-fm-005**: 위와 유사 — 만성질환 follow + 예방접종 schedule.

#### 마취과 R1 (3명)

- **r1-anesth-001**: (a) PreOp 30분. (b) 시니어. (c) Friction: ASA + STOP-BANG + Mallampati 1-tap 통합 부재. (d) Risk: 평가 누락.
- **r1-anesth-002 (소아 마취)**: (a) Cole's formula 매번. (b) 손계산. (c) Friction: 소아 ETT/dose v2 deferred. (d) Risk: tube size 오류.
- **r1-anesth-003 (만성통증)**: (a) opioid 등가 변환 매일 5번. (b) 등가표 종이. (c) Friction: opioid 등가 변환기 v2 deferred — 가장 절박한 gap. (d) Risk: 등가 오류 → overdose/underdose.

#### 신경과 R1 (3명)

- **r1-neuro-001**: (a) Stroke onset 4h 30min tPA last call. (b) NIHSS 사이트. (c) Friction: tPA window dashboard 부재. (d) Risk: window miss.
- **r1-neuro-002 (epilepsy)**: (a) AED dose adjust. (b) UpToDate. (c) Friction: AED dose v2. (d) Risk: AED level toxicity.
- **r1-neuro-003 (movement)**: (a) PD UPDRS + levodopa titration. (b) 사이트. (c) Friction: PD 약물 framework 카드 부재. (d) Risk: titration 오류.

#### 마이너 R1 (4명)

- **r1-path-001**: (a) 조직 슬라이드 분류 학습. (b) 책 + atlas. (c) Friction: 병리 분류 카드 없음. (d) Risk: 학습 곡선 ↑.
- **r1-rad-001**: (a) 응급 CT 판독 학습. (b) atlas. (c) Friction: 영상의학 reference 카드 부재. (d) Risk: 미스 판독.
- **r1-em-001 (응급 일반)**: (a) 야간 30명 lookup. (b) UpToDate. (c) Friction: 야간 batch mode 부재. (d) Risk: 효율 ↓.
- **r1-sx-005 (lap)**: (a) 외상 진단서. (b) 한글 양식. (c) Friction: 진단서 wizard 부재. (d) Risk: 양식 오류.

#### 산부 / 정신 / 신경 / 마취 R1 보강

- **r1-obgy-005 (출산 lead)**: (a) 분만 중 1초 lookup. (b) 카톡. (c) Friction: 분만 중 보조 화면 없음. (d) Risk: 결정 지연.
- **r1-psych-005**: (a) 약물 상호작용 + PHQ-9 trend. (b) 사이트. (c) Friction: trend 그래프 부재. (d) Risk: 약물 부작용.
- **r1-neuro-005**: (a) Stroke 야간 NIHSS + window. (b) 종이. (c) Friction: dashboard 부재. (d) Risk: window miss.
- **r1-anesth-005 (PreOp)**: (a) PreOp ASA. (b) 시니어. (c) Friction: chip + 1-tap. (d) Risk: 평가 누락.

### R2 — 37명 (분과별)

#### 내과 R2 (6명)

- **r2-im-001 (분과 결정 후)**: (a) 분과 환자 lead 회진. (b) 분과 가이드 + 시니어. (c) Friction: 분과 deep search 가 학회 사이트 deep link 의존. (d) Risk: 가이드 변경 missed.
- **r2-im-002 (호흡기)**: (a) GINA 2025 변경 후 외래. (b) KATRD. (c) Friction: 가이드 diff 기능 (C5) features.json 에 명시 안됨. (d) Risk: 구가이드 적용.
- **r2-im-003 (신장)**: (a) KDIGO 2024 변경 적용. (b) KSN. (c) Friction: 변경 push 없음. (d) Risk: protocol mismatch.
- **r2-im-005 (호흡기)**: ABG 분석 즉답 부재. (a) 야간 ABG 결과 받자마자. (b) 손계산 nomogram. (c) Friction: ABG 1-tap interpreter 부재. (d) Risk: 산-염기 잘못 판정.
- **r2-im-006 (감염)**: 균-항생제 매트릭스 부재 — 가장 절박. (a) 균혈증 culture report 직후. (b) IDSA 사이트. (c) Friction: 균/약 매트릭스 부재. (d) Risk: stewardship 위반.

#### 응급 R2 (3+1명)

- **r2-er-001**: 응급실 lead 30+ 환자 priority. dashboard 부재. (a) 야간 shift 시작 직후. (b) 화이트보드. (c) Friction: priority dashboard 없음. (d) Risk: critical patient miss.
- **r2-er-002 (외상 senior)**: 외상 4명 priority. (a) 외상 activation. (b) ATLS 매뉴얼. (c) Friction: 동시 4명 priority dashboard 부재. (d) Risk: 우선순위 오류.
- **r2-er-003 (재난)**: START triage 카드 부재. (a) 재난 시뮬. (b) 종이 매뉴얼. (c) Friction: 재난 카드 없음. (d) Risk: 실제 재난 시 적용 X.
- **r2-em-005 (외상 보강)**: 분과 콜 조율 dashboard 부재.

#### 외과 R2 (3+2명)

- **r2-sx-001 (위장관)**: 위암 stage NCCN deep link 의존. (a) 외래 stage 결정. (b) NCCN PDF. (c) Friction: stage 결정 시 한국 KCA 카드 부재. (d) Risk: stage misclassification.
- **r2-sx-002 (유방·내분비)**: BIRADS/Bethesda 카드 wiring 미확인.
- **r2-sx-003 (혈관·이식)**: AAA + DOAC bridging. (a) 외래 결정. (b) UpToDate. (c) Friction: CHA2DS2-VASc 카드 wiring OK, but bridging framework 부재.
- **r2-sx-005 (외상 lead)**: 동의서 자동화 부재.
- **r2-sx-006 (흉부)**: ICU vent setting reference 부재.

#### 소아과 R2 (3명)

- **r2-peds-001 (외래+입원)**: 체중별 dose + 예방접종 — v2 gap.
- **r2-peds-002 (소아 신경)**: 영아 AED dose — v2 gap.
- **r2-peds-003 (혈액·종양)**: BSA 항암 dose — v2 gap.

#### 산부인과 R2 (3+1명)

- **r2-obgy-001 (분만실)**: PPH 5분 결정 chain — framework 부재. (a) PPH activation. (b) 매뉴얼. (c) Risk: 5분 안 결정 지연.
- **r2-obgy-002 (부인종양)**: FIGO 2023 변경 push 부재.
- **r2-obgy-003 (모체태아)**: GDM 인슐린 — 산모 dose v2.
- **r2-obgy-005 (IVF)**: protocol 검색 + 메모.

#### 정신과 R2 (3+1명)

- **r2-psych-001 (입원)**: 약물 다중 상호작용 매트릭스 부재.
- **r2-psych-002 (외래·중독)**: CIWA-Ar 매 4시간 — 자동 카운터 부재. (a) detox unit. (b) 종이 chart. (c) Friction: 자동 timer + benzo titration helper 부재. (d) Risk: titration 오류.
- **r2-psych-003 (노년)**: 노년 약물 deprescribing — 카드 부재.
- **r2-psych-005**: ECT protocol pin 부재.

#### 가정의학 R2 (3명)

- **r2-fm-001 (외래 lead)**: 5분 외래 통합 — F230 강화 필요.
- **r2-fm-002 (호스피스)**: opioid 등가 — v2.
- **r2-fm-003 (스포츠)**: SCAT-5 + return-to-play 카드 부재.

#### 마취과 R2 (3+1명)

- **r2-anesth-001 (수술 lead)**: ASA 3 + RCRI 3+ defer framework 부재.
- **r2-anesth-002 (집중치료)**: ARDS PEEP 카드 부재.
- **r2-anesth-003 (만성통증)**: opioid 정책 부재.
- **r2-anesth-005 (ICU)**: vent setting 즉답.

#### 신경과 R2 (3+1명)

- **r2-neuro-001 (stroke unit)**: tPA + MT + DAPT chain 부재.
- **r2-neuro-002 (MS)**: DMT 신약 push 부재.
- **r2-neuro-003 (수면)**: PSG AI 보조 out of scope.
- **r2-neuro-005 (epilepsy)**: EEG 패턴 retention.

#### 병리 R2

- **r2-path-001**: 진단 정확성 검토 retention 카드 부재.

### R3 — 37명 (분과별)

#### 내과 R3 (5명)

- **r3-im-001 (심장)**: 보드 3개월 + clinical R3. (b) Anki + KSC. (c) Friction: 분과 보드 prep 한국 시험 기준 부재. (d) Risk: 보드 fail.
- **r3-im-002 (내분비)**: GLP-1/SGLT2 catch-up. push 부재.
- **r3-im-003 (종양)**: 항암 protocol 100가지. dose v2 + protocol 라이브러리 부재.
- **r3-im-005 (종양)**: 보드 prep 통합 부재.
- **r3-im-006 (류마티스)**: DAS28 + Biologics 보험. Biologics 보험 카드 부재.

#### 외과 R3 (3+2명)

- **r3-sx-001 (대장항문)**: 보드 + fellow + clinical 3중. mentor dashboard 부재.
- **r3-sx-002 (간담췌)**: MELD-Na transplant priority 카드 미확인.
- **r3-sx-003 (소아외과 fellow)**: 소아 dose v2 + 멘토 자료 archive 부재.
- **r3-sx-005 (일반외과)**: 후배 supervise dashboard 부재.
- **r3-sx-006 (정형 spine)**: spine 학습 카드 부재.

#### 응급 R3 (3+1명)

- **r3-er-001 (chief)**: chief workload 시각화 부재.
- **r3-er-002 (외상센터)**: 한국형 ATLS 가이드 정리 부재.
- **r3-er-003 (지역응급)**: 전원 의뢰 양식 — HO01 진료의뢰서 있지만 전원 specific X.
- **r3-em-005 (외상 lead)**: RTS 카드 부재.

#### 소아 R3 (3명)

- **r3-peds-001 (chief)**: 보드 prep + R supervise 부재.
- **r3-peds-002 (소아 심장)**: 선천성 심장 분류 + ECMO 부재.
- **r3-peds-003 (소아 감염)**: 항생제 dose BSA — v2.

#### 산부 R3 (3+1명)

- **r3-obgy-001 (chief 산과)**: 분만의 위기 framework 부재.
- **r3-obgy-002 (chief 부인과)**: FIGO/RMI 카드 미확인.
- **r3-obgy-003 (모체태아)**: IOTA/ISUOG/Bishop 카드 부재.
- **r3-obgy-005 (모체)**: 사산 case follow.

#### 정신 R3 (3+1명)

- **r3-psych-001 (chief)**: ECT/TMS protocol pin 부재.
- **r3-psych-002 (외래)**: CBT 50분 차팅 부재.
- **r3-psych-003 (소아·청소년)**: ADHD-Conners/M-CHAT 카드 부재.
- **r3-psych-005 (ADHD)**: 보호자 면담 노트.

#### 가정의학 R3 (3+1명)

- **r3-fm-001 (chief)**: 진로 framework 부재.
- **r3-fm-002 (개원 prep)**: 효율 dashboard 부재.
- **r3-fm-003 (호스피스 fellow)**: ESAS/PPS/PaP 카드 부재.
- **r3-fm-005 (호스피스)**: 보호자 상담 양식.

#### 마취 R3 (3+1명)

- **r3-anesth-001 (chief)**: 마취 보드 prep + 수술 lead.
- **r3-anesth-002 (집중치료)**: SOFA/RASS/CAM-ICU + ECMO.
- **r3-anesth-003 (산과)**: fetal distress score.
- **r3-anesth-005 (통증)**: BPI trend graph.

#### 신경 R3 (3+1명)

- **r3-neuro-001 (chief)**: 분과 다양 + 보드.
- **r3-neuro-002 (NCC)**: ICH score + Hunt-Hess + DNR framework.
- **r3-neuro-003 (말초)**: GBS-SI 카드 부재.
- **r3-neuro-005 (Stroke)**: TPA/MT 결정 dashboard.

### R4 — 34명 (분과별)

> R4 공통: 보드 시험 D-30, fellow/봉직/개원 결정, R supervise + clinical lead. (a) 보드 prep 마지막 spurt + 임상 책임 직전 (b) UpToDate / Anki / 시니어 카톡 (c) 분과별 한국 보드 prep 카드 부재 + 진로 결정 framework 부재 (d) 보드 fail 시 1년 추가 — 절박.

#### 내과 R4 (3+3명)
- **r4-im-001 (분과 결정 직전)**: 보드 + 진로. EDU01 final prep 카드 분과별 미흡.
- **r4-im-002 (류마티스)**: Biologics 보험. Biologics 보험 카드 부재.
- **r4-im-003 (감염)**: MDR-AB colistin + tigecycline. 균-약 매트릭스 부재.
- **r4-im-005 (류마티스)**: 보드 마무리 + 후배 mentor.
- **r4-im-006 (종양)**: 임상시험 IRB tool 부재.
- **r4-im-007 (호흡기)**: 기관지경 mentor 가시성.

#### 외과 R4 (3+2명)
- **r4-sx-001 (보드+봉직)**: 수술 lead + 보드 mental 부담.
- **r4-sx-002 (이식 fellow)**: tacrolimus trough 시기별 카드 부재.
- **r4-sx-003 (군의관 후)**: 봉직 vs 개원 framework.
- **r4-sx-005 (senior)**: 동의서 자동화.
- **r4-sx-006 (정형 spine senior)**: 도수치료 청구.

#### 응급 R4 (3+1명)
- **r4-er-001 (보드+봉직)**: 분과 거부 시 alt + 보드.
- **r4-er-002 (외상 fellow 지원)**: 한국 자리 5명. 임상+연구 evaluation 부재.
- **r4-er-003 (임상강사)**: 강의 case 노트 부재.
- **r4-em-005 (외상 lead)**: R1-R2 supervise dashboard.

#### 소아 R4 (3명)
- **r4-peds-001 (보드+진로)**: 위기 분과 진로 framework.
- **r4-peds-002 (NICU fellow)**: 23주 600g dose 0.5mL — v2 gap critical.
- **r4-peds-003 (소아응급 fellow)**: 24/7 lead 한계.

#### 산부 R4 (3+1명)
- **r4-obgy-001 (보드+분만 봉직)**: 의료소송 1순위 — risk 평가 framework 부재.
- **r4-obgy-002 (부인종양 fellow)**: 1자리 — 임상+연구 portfolio 부재.
- **r4-obgy-003 (모체태아 fellow)**: 다중 결정.
- **r4-obgy-005**: 분만 + IVF + 자문 schedule.

#### 정신 R4 (3+1명)
- **r4-psych-001 (보드+봉직)**: 보험 수가 + 환자.
- **r4-psych-002 (소아·청소년 fellow)**: 학교 + 가족 colab tool 부재.
- **r4-psych-003 (군의관 후)**: 정책 catch-up.
- **r4-psych-005**: 정신요법 supervise.

#### 마취 R4 (3+1명)
- **r4-anesth-001 (보드+봉직)**: 1주 70 case + 보드.
- **r4-anesth-002 (집중치료 fellow)**: ICU 15 + ECMO 2 — chief responsibility.
- **r4-anesth-003 (만성통증 fellow)**: 마약 60% — 정책+효과.
- **r4-anesth-005 (ICU)**: transfusion 보험.

#### 신경 R4 (3+1명)
- **r4-neuro-001 (보드+봉직)**: 1년 안에 모든 결정.
- **r4-neuro-002 (stroke center fellow)**: tPA chain.
- **r4-neuro-003 (epilepsy fellow)**: AED level.
- **r4-neuro-005 (Stroke senior)**: R1-R3 mentor.

### 교수님 / 펠로우 — 55명

#### 내과 교수 (7명)
- **att-im-001 (심장 1년차)**: 외래 30 + 회진 + R mentor + 학회. UpToDate + KSC + 학회 메일 대체. PubMed alert features.json 에 없음 — burnout risk.
- **att-im-002 (소화기 부교수)**: PI 책임 + 진료. PubMed alert + grant tracker 부재.
- **att-im-003 (호흡기 노년)**: 디지털 단순성 요구 — UI 복잡도 risk, 5초 검색만 OK.
- **att-im-004 (심장 1년차 dup)**: 3중 schedule dashboard.
- **att-im-005 (호흡기 senior)**: 외래 5분 카드.
- **att-im-006 (감염 senior)**: stewardship 위원회 자료 archive.
- **att-im-007 (내분비 DM)**: DM 가이드 + 교육.

#### 응급 (3+1)
- **att-er-001 (펠로우 후)**: 야간 + mentor.
- **att-er-002 (외상 director)**: 외상센터 운영 dashboard 부재.
- **att-er-003 (학회 이사)**: 가이드 diff (C5) tool 부재.
- **att-em-002 (야간 attending)**: R1-R2 mentor visibility.

#### 외과 (3+3)
- **att-sx-001 (간담췌 강사)**: 수술 결과 + 연구.
- **att-sx-002 (대장항문 부교수)**: NCCN/KCA + fellow 양성.
- **att-sx-003 (정형 명예교수)**: 단순한 검색.
- **att-sx-005 (외상)**: 야간 + supervise.
- **att-sx-006 (흉부)**: ECMO 결정.
- **att-sx-007 (정형 senior)**: 후배 mentor.

#### 가정의학 (3+1)
- **att-fm-001 (개원의 교수)**: 환자 5분 — 효율이 곧 수익.
- **att-fm-002 (대학교수)**: 4중 부담.
- **att-fm-003 (학장)**: 행정+진료.
- **att-fm-005 (외래 senior)**: 만성질환 + 외래 시간.

#### 소아 (3+1)
- **att-peds-001 (강사)**: 저출산 효율.
- **att-peds-002 (소아응급 부교수)**: 365×24 fellow 양성.
- **att-peds-003 (학회 임원)**: 위기 정책.
- **att-peds-005 (NICU 교수)**: NICU lead + 교육.

#### 마취 (3+1)
- **att-anesth-001 (강사)**: 1주 70 case.
- **att-anesth-002 (만성통증)**: 의존성 + 정책.
- **att-anesth-003 (학회 회장)**: 정원 정책.
- **att-anesth-005 (ICU senior)**: ICU + PreOp.

#### 산부인과 (3+1)
- **att-obgy-001 (부인종양 강사)**: 부인암 + 가족.
- **att-obgy-002 (분만+모체태아 부교수)**: 의료소송 위기.
- **att-obgy-003 (학회 이사)**: K-baby 위기 정책.
- **att-obgy-005 (모체)**: 야간 분만 + 교육.

#### 정신 (3+1)
- **att-psych-001 (강사)**: 보험 수가 위기.
- **att-psych-002 (소아·청소년)**: 학교 + 가족 통합 부재.
- **att-psych-003 (학회)**: 사회 stigma.
- **att-psych-005 (외래)**: 외래 + 정신요법 supervise.

#### 신경 (3+1)
- **att-neuro-001 (강사)**: stroke center 24/7.
- **att-neuro-002 (stroke center 부교수)**: 분과 협상 + 정책.
- **att-neuro-003 (학회)**: 고령화 부담.
- **att-neuro-005 (Stroke senior)**: stroke + 교육.

#### 펠로우 14명
- **fel-card-001 (심장)**: cath + 외래 + 학회.
- **fel-pulmo-001 (호흡기)**: ICU 24/7 + 기관지경.
- **fel-onco-001 (혈액종양)**: 임상시험 IRB dashboard.
- **fel-renal-001 (신장 투석)**: KDIGO push.
- **fel-gi-001 (소화기 EUS)**: EUS 술기 카드.
- **fel-id-001 (감염)**: 균-항생제 매트릭스 + stewardship push.
- **fel-rheum-001 (류마티스)**: Biologics 보험.
- **fel-endo-001 (내분비)**: FRAX 카드 부재.
- **fel-pedscard-001 (소아 심장)**: ECMO + cath 자문.
- **fel-sx-colorectal-001**: 수술 standardization pin.
- **fel-sx-thoracic-001**: 흉부 + ECMO senior.
- **fel-em-trauma-001**: ATLS instructor.
- **fel-em-ped-001**: PEWS 카드.
- **fel-anesth-pain-001**: 신경차단 protocol pin.

> 교수/펠로우 공통: (a) 외래/회진/시술 직전 5초 lookup (b) UpToDate + 학회 사이트 + 후배 카톡 (c) Friction: PubMed alert/citation manager/mentor dashboard/가이드 diff/연구 IRB tool 부재 (d) Risk: 학회 임원/director 급은 가이드 diff 책임 — features.json C5 없음 → 본인 책임 ↑.

### 연구자 — 13명

- **researcher-001 (RCT designer)**: (a) RCT protocol drafting + IRB 제출. (b) Word + Excel + EndNote. (c) Friction: IRB 동의서 빌더 (R109+ planned) 실체 없음, citation manager 없음. (d) Risk: 외부 ref 의존.
- **researcher-002 (PhD 분자생물)**: (a) Bench → clinical 매핑. (b) PubMed + 카톡 collaboration. (c) Friction: bench-to-bedside metadata 없음. (d) Risk: 임상 의사 collaboration 실패.
- **researcher-003 (의료통계)**: (a) RCT 자료 분석. (b) R/SAS + manuscript. (c) Friction: 통계 helper (R109+) 없음, 의사-통계 통역 tool 없음. (d) Risk: communication 실패.
- **res-rct-001 (임상시험센터)**: RCT 가이드 변경 push.
- **res-basic-001 (PhD post-doc)**: bench-bedside.
- **res-stat-001 (통계 분석가)**: 분과별 통계 표준.
- **res-hec-001 (보건경제)**: 보험 청구 데이터.
- **res-clin-001 (시험 coordinator)**: enrollment + protocol dashboard.
- **res-reg-001 (regulatory)**: 식약처 가이드 변경 push.
- **res-device-001 (의료기기)**: FDA-식약처 매칭.
- **res-pharma-001 (약물경제)**: 약물 cost-eff + 보험.
- **res-it-001 (Health IT)**: EMR + AI 가이드.
- **res-pub-001 (보건정책)**: 정책 변경 push.

> 연구자 공통: 현 GuideOne 임상의 중심 — 연구자 features 거의 없음. F210 검색 + bookmark 만 활용 가능. **major gap**.

### 개원의 — 11명

- **priv-fm-001 (가정 단독)**: (a) 외래 5분. (b) UpToDate + KAFM + 심평원. (c) Friction: 보험 EDI/KDC 카드 부재. C2 약물 dose 잘 wired but 외래 1탭 통합 부족. (d) Risk: 옛 가이드 → 청구 오류.
- **priv-peds-001 (소아 단독)**: (a) 외래 60 + 예방접종. (b) 손계산. (c) Friction: 소아 dose v2 + 예방접종 schedule 카드 부재 — 가장 큰 gap. (d) Risk: dose error → 환아 위험.
- **priv-im-001 (내과 DM/HTN)**: (a) HbA1c review. (b) KDA + KSH. (c) Friction: 신기능별 약물 조정 표 + 산정특례 보험 부재. (d) Risk: 청구 환수.
- **priv-ent-001 (이비)**: (a) 외래 80-100건. (b) 시니어 카톡. (c) Friction: ENT 항생제 dose 카드 + 내시경 소견 quick-fill 부재. (d) Risk: 항생제 부적절.
- **priv-ortho-001 (정형)**: (a) 진단서/소견서. (b) Word 양식. (c) Friction: 산재/자보/실손 청구 코드 카드 + 진단서 wizard 부재 — 가장 큰 gap. (d) Risk: 청구 환수 + 의료분쟁.
- **priv-uro-001 (비뇨)**: IPSS 자동화. 외래 wiring 부재.
- **priv-ophth-001 (안)**: 안저 분류 + 라식 보험.
- **priv-derm-001 (피부)**: 비급여 카탈로그.
- **priv-orient-001 (한방협진)**: 한양방 보험 분리.
- **priv-checkup-001 (검진센터)**: 검진 결과 + 가이드 매칭.
- **priv-pain-001 (통증)**: 신경차단 보험 + BPI trend.

> 개원의 공통: **보험·산재·자보·실손·비급여 카탈로그가 features.json 에 없음** — 11/11 모두 동일한 pain point. priv 시장 진입을 위해 우선 development 우선순위 1.

---

## Missing features 우선순위 (페르소나 빈도 × 임팩트)

| Rank | Feature | 페르소나 # | Persona examples | Solvable |
|---|---|---|---|---|
| 1 | **소아 / NICU dose 계산기 v2 확장** (체중 + BSA + 신생아 GA-PNA + 항생제 / 마취 / 항암 etc.) | 35 | r1-peds-002, r4-peds-002, priv-peds-001, fel-pedscard-001 | high (C2 확장) |
| 2 | **가이드라인 개정 push 알림 (F080)** (분과 구독 + KDA / KDIGO / GINA / NCCN / FIGO / IDSA 등 한국 학회 + 국제 가이드 diff 시각화) | 50 | r1-im-005, r2-im-003, r4-im-002, fel-id-001, priv-im-001 | high |
| 3 | **외래 5분 quick-card 통합** (가이드라인 + 약물 + 청구 코드 + 메모 = 1 화면 1 환자) | 60 | r1-fm-001, r2-fm-001, priv-fm-001, att-im-005 | medium (F340 강화) |
| 4 | **노트 / 동의서 / 진단서 라이브러리** (progress note bulk-fill 30건/일 + 수술 동의서 wizard + 산재/자보/실손 진단서) | 45 | intern-002, intern-003, r1-sx-001, priv-ortho-001 | medium |
| 5 | **opioid 등가 변환기** (Morphine ↔ Fentanyl ↔ Oxycodone ↔ Tramadol, IV/PO 변환) | 18 | r1-anesth-003, r2-fm-002, r3-anesth-005, r4-anesth-003 | high (C2 확장) |
| 6 | **분과별 보험 청구 카드** (산재 / 자보 / 실손 / 산정특례 / 비급여 카탈로그 + 코드) | 28 | priv-ortho-001, priv-pain-001, priv-derm-001, r4-im-002 | high |
| 7 | **R1-R2 mentor dashboard** (회진 supervise + 진도 + 자료 공유 + 후배 진도 가시성) | 22 | r2-im-001, r3-im-002, att-em-002, r4-em-005 | medium |
| 8 | **다중 환자 priority dashboard** (응급실 5명 + 외상 4명 동시) | 12 | r1-er-001, r2-er-002, r3-er-002, att-er-001 | medium (Rounds Mode 확장) |
| 9 | **분과 보드 prep SR 카드** (한국 보드 시험 분과 맞춤 — 내과/외과/응급/소아/산부인과/정신/신경/마취/가정 9 분과) | 38 | r3-im-001, r4-anesth-001, r3-er-001, r4-er-001 | medium (EDU01 확장) |
| 10 | **opioid stewardship + 정책 reference** | 8 | r2-anesth-003, r3-fm-003, r4-anesth-003, att-anesth-002 | medium |
| 11 | **균 - 항생제 매트릭스** (분과별 + 다제내성균 + stewardship) | 15 | r2-im-006, r4-im-003, fel-id-001, att-im-006 | medium |
| 12 | **연구자 toolkit** (PubMed alert + citation manager + IRB 동의서 빌더) | 18 | researcher-001, researcher-002, res-rct-001, att-im-002 | medium (3rd party deep link) |
| 13 | **fellow 인터뷰 portfolio tool** (임상 case + 연구 abstract + 추천서 archive) | 15 | r3-er-002, r4-obgy-002, r4-peds-002, fel-em-trauma-001 | low (out of scope) |
| 14 | **분과 가이드 diff 위원 tool** (C5 — 학회 이사용) | 6 | att-er-003, att-fm-003, att-obgy-003, att-psych-003 | medium |
| 15 | **노년정신 / 노년의학 deprescribing 카드** | 5 | r2-psych-003, att-im-003, att-fm-005 | low |
| 16 | **전원 의뢰서 wizard** (HO01 진료의뢰서 확장 + 지역 응급의료) | 8 | r3-er-003, intern-001, r1-er-001 | medium (HO01 확장) |
| 17 | **응급실 다중환자 + 분과 콜 dashboard** | 10 | r1-er-001, r2-er-002, r3-er-001 | medium |
| 18 | **재난 의학 시뮬레이터 (START triage / ICS framework)** | 4 | r2-er-003, att-er-002 | low |
| 19 | **소아 정신과 / 학교 colab tool** | 6 | r1-psych-002, r3-psych-003, r4-psych-002, att-psych-002 | low |
| 20 | **자보/실손 진단서 wizard** | 12 | priv-ortho-001, priv-pain-001, intern-003, r4-sx-005 | high (HO01 패턴) |

---

## Friction surface 별 분포 (상세)

| Surface | 페르소나 # | 현 GuideOne 상태 | 우선 액션 |
|---|---|---|---|
| **검색** | 248 (전원) | F210 + GL01 + GL02 + UX02 (Cmd+K) — 잘 wired, 665 entries | 한·영 mixed query, 분과 + 시기 + 출처 facet 강화 |
| **약물 dose** | 95 | C2 (체중/eGFR), F022 (카드→보험 이동), F023 (카드→점수 이동) | 소아/NICU/항암/opioid 등가 v2 확장 — **가장 큰 gap** |
| **점수 계산기** | 75 | F030 (30개), F031, F250 (action-verb ban) | 분과별 누락 점수 확장 (GBS-SI, MELD-Na, ICH, RTS, FRAX, DAS28, SCAT-5, ESAS) |
| **회진 / 차팅** | 50 | RD01 (Rounds redesign), CR04 (Rounds Mode E2E), HM03 (9 mode preset) | 응급실 multi-patient, 외래 5분 통합, progress note bulk-fill |
| **학습 / SR** | 35 | EDU01 (FSRS), EDU02 (계산기→SR auto), EN01 (Duolingo streak) | 한국 분과 보드 prep + 학생 KMLE 모의고사 R109+ 실체화 |
| **보험** | 28 | F040 (약), F041 (검사/시술), F042 (갱신 경고) | 산재 / 자보 / 실손 / 산정특례 / 비급여 추가 — **개원의 진입에 critical** |
| **노트 / 양식** | 40 | F500 (퇴원 요약), HO01 (진료의뢰서) | progress note / 수술 동의서 / 진단서 / 소견서 라이브러리 |
| **paging / mentor** | 22 | PG01 (urgency 4-tier), PG02 (당직 routing) | R-진도 + 자료 공유 + 후배 가시성 dashboard |
| **personal library** | 25 | F501 (R191 신기능 — PDF import + 카탈로그 매칭 + 인앱 뷰어) | 학회 자료 / fellow 인터뷰 자료 archive — 펠로우/R4 강력 효용 |
| **mentor dashboard** | 22 | 부재 | 회진 supervise + 진도 + 자료 공유 |
| **연구 toolkit** | 18 | 부재 (Round 109+ planned 만) | PubMed alert + citation manager + IRB 동의서 빌더 |
| **분과 가이드 diff** | 6 | 부재 (C5 위원 tool 언급) | 학회 이사 / 부교수 / 위원회 자료 |

---

## 카테고리별 underserved 정도 (1=가장 잘 도움, 5=가장 미흡)

| Category | 점수 | 이유 |
|---|---|---|
| 실습생 (11) | **2.5** | KMLE 모의고사 / OSCE 시뮬 placeholder. SR/검색은 OK. 분과별 retention stats 부재. |
| 인턴 (13) | **2** | 검색 + 점수 + 약물 dose 잘 wired. 마이너 rotation 분과 reference 적음. |
| R1 (37) | **2.5** | 분과 점수 다수 wiring, 약물 dose 일부. 소아/NICU/외과 동의서 / 분만 dashboard 부재. |
| R2 (37) | **3** | 분과 deep dive — 가이드 변경 push + 보드 prep + 균-항생제 매트릭스 부재. |
| R3 (37) | **3.5** | chief workload + 보드 + 진로 framework + fellow 인터뷰 prep — 거의 부재. |
| R4 (34) | **3.5** | 보드 D-30 + 진로 + 봉직 framework — EDU01 한국 보드 분과별 미흡. |
| 교수/펠로우 (55) | **4** | PubMed alert + citation + mentor dashboard + 가이드 diff + 연구 tool — 거의 부재. |
| 연구자 (13) | **5** | features.json 에 거의 없음. 검색/북마크 만 활용 가능. **가장 underserved**. |
| 개원의 (11) | **4** | 보험 청구 / 산재 / 자보 / 비급여 카탈로그 부재. 약물 dose / 가이드 검색 OK. |

---

## Round 195 권고 우선순위

### Phase A — quick wins (1-2 라운드)
1. **소아 / NICU dose calc v2 (Track A)** — C2 확장. 35 페르소나 즉시 영향. SaMD 정보 표현 유지.
2. **F080 가이드라인 개정 push 알림** — 분과 구독 + 디바이스 푸시. 50 페르소나 영향.
3. **opioid 등가 변환기** — C2 보조. 18 페르소나.
4. **분과 점수 확장 (GBS-SI, MELD-Na, ICH, RTS, FRAX, DAS28)** — F030 확장.

### Phase B — medium effort (3-5 라운드)
5. **분과 보험 카드 (산재/자보/실손/비급여)** — 개원의 11 + R4-R3 진로 = 30+ 페르소나. **개원 시장 진입 critical**.
6. **외래 5분 quick-card 통합** (가이드 + 약물 + 코드 + 메모 1 화면) — 60 페르소나.
7. **노트 라이브러리** (progress note + 수술 동의서 + 진단서 wizard) — 45 페르소나.
8. **R1-R2 mentor dashboard** — 22 페르소나.

### Phase C — larger initiatives (6+ 라운드)
9. **한국 분과 보드 prep SR 카드** — 9 분과 × FSRS — 38 페르소나.
10. **균-항생제 매트릭스 + stewardship 카드** — 15 페르소나.
11. **연구자 toolkit (PubMed alert + citation + IRB)** — 18 페르소나, 교수 진입 critical.
12. **응급실 다중환자 priority dashboard** — 12 페르소나, 응급의학 진입 critical.

---

## SaMD / F250 Safety 검증

본 평가는 F250 SaMD 가드 인지하에 작성:
- 페르소나 "권고 받고 싶다" 표현 발견 — GuideOne 응답 시 **"참고 점수", "분류 결과"** 등 정보 표현으로 변환 필요
- 약물 dose 계산기 = 환자별 dose **계산만** 표시, "투여하라" / "처방하라" 출력 금지
- 점수 계산기 = 점수만, "권고 X", "분류 X"
- 가이드라인 카드 = 학회 사이트 deep link + 메타데이터만 — 본문 0 byte 저장 (Rule C)
- 임상 결정 = 의사 본인 책임 — disclaimer footer (F120) 모든 surface

본 평가 자체에 "권고" / "처방" / "시행" / "투여" 등 action verb 의도적 회피 — pain point / friction / risk 만 describe.

---

## 평가 한계

- 페르소나 library 의 `daily_top3` / `pain_points` / `guideone_uses` 가 이미 GuideOne 친화적 phrasing → bias 가능
- 실제 임상의 인터뷰 (Round 191+ planned) 결과로 검증 필요
- 분과 정원 / 봉직 시장 상황 등 외부 데이터는 페르소나 quote 기반 — 객관 통계 cross-ref 부족
- 개원의 11 페르소나는 priv-* 7 + 라이브러리 v1.5 추가 4 — 실제 priv 시장 인터뷰 부재
- 펠로우 14 페르소나는 분과 분류 wide — 분과 fellow 정원 / 자리 수 검증 필요
