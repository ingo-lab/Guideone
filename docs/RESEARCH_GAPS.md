# GuideOne 콘텐츠 갭 + 신기능 Research

> **작성일**: 2026-05-01
> **현재 catalog**: 355 가이드라인 (KR 161 / INTL 194)
> **목적**: Round 32+ 작업 우선순위 자료. 학회/계산기/기능 갭을 한 화면에 정리.
> **scope**: research only — 본 문서는 코드/시드 변경 없음.

---

## TL;DR

- **한국 갭이 가장 작음**: 33개 전문과목학회 중 ~28개 cover. 빠진 핵심은 **대한안과학회 (KOS)·대한피부과학회 (KDA, 일부 sub만 있음)·대한정신건강의학회 (KNPA, 일부)·대한이비인후과학회 (KORL)·대한방사선종양학회 (KOSRO)·대한작업환경의학회**.
- **미국 갭이 큼**: ACC/AHA/ADA/IDSA/NCCN/ASCO/ACP/ATS/AAN 만 cover. **AAFP·AAP·ACOG·AACE·ASA·AANS·AUA·APA·AAOS·ACR (Rheumatology)·ACR (Radiology)·ACG·AGA (1개만)·SHM** 등 의대생 1차 reference 학회 미반영.
- **유럽**: ESC/ESMO·EASL·EULAR·ERS·ESPEN 외 **ESH·EAU·EHA·EASD·ESPGHAN·ESICM·ESCMID·EAES·ESTS·ESHRE·EAN·EAACI** 미반영.
- **일본 사실상 zero**: 단 5개 (JCS/JSH/JDS/JSGE/JSN 각 1개). **JAID/JSC·JSN·JSGE·JNS·JOA·JSCC·JSE·JSPS·JSDT·JSPN·JLA** 등 다수 missing.
- **계산기**: 27개 보유, MDCalc ~600개 대비 5%. 매일 쓰는 것 중 P0 누락 = **NIHSS·SOFA·APACHE II·HEART (있음)·Wells (있음)·QTc Bazett·HOMA-IR·Ottawa Ankle/Knee·Alvarado·CAM-ICU·RASS·ICH score·Hunt-Hess·FENa·Framingham/ASCVD risk**.
- **신기능**: 의대생/전공의가 카카오방에서 가장 자주 묻는 것은 **(1) 약물 상호작용 체커 (2) ICD-10 lookup (3) 검사 정상치 ref (4) 약물 dose adjustment (CrCl 별)**. P0 후보.

---

## Task 1 — 학회/가이드라인 갭

### 1.1 한국 (현재 cover 28/33 전문과목학회)

#### Cover 됨 (catalog 확인)
순환기·고혈압·이상지질·당뇨·내분비·갑상선·신장·간·췌장담도·소화기·대장항문·위·감염·천식알레르기·결핵호흡기·류마티스·혈액·종양내과·가정의학·산부인과·비뇨·정형·흉부외과·신경과·신경외과·재활·마취통증·중환자·소아 (sub 다수)·응급/외상·이식·비만·골대사·핵의학·영상의학.

#### **빠진 핵심 학회 (한국)**

| # | 학회 | 영문명 | 대표 가이드라인 후보 (1-3) | URL 후보 |
|---|---|---|---|---|
| K1 | **대한안과학회** | Korean Ophthalmological Society (KOS) | 당뇨망막병증 진료지침; 녹내장 진료지침 (한국녹내장학회는 catalog 有, 모학회 KOS 부재) | https://www.ophthalmology.org |
| K2 | **대한피부과학회** | Korean Dermatological Association (KDA) | 한국형 아토피피부염 진료 지침; 한국인 백반증 진료 지침; 만성 두드러기 (있음 sub만) | https://www.derma.or.kr |
| K3 | **대한신경정신의학회 (KNPA)** | Korean Neuropsychiatric Association | 주요우울장애 한국형 약물치료 알고리듬 (KMAP-DD); 조현병 KMAP-SCZ; 양극성장애 KMAP-BP | https://www.knpa.or.kr |
| K4 | **대한이비인후과학회** | Korean Society of Otorhinolaryngology (KORL-HNS) | 알레르기비염 진료지침 (KAAACI 있음); 만성 부비동염; 돌발성 난청 가이드라인 | https://www.korl.or.kr |
| K5 | **대한방사선종양학회** | Korean Society for Radiation Oncology (KOSRO) | 부위별 표준 방사선치료 권고안 (유방·전립선·폐) | https://www.kosro.or.kr |
| K6 | **대한직업환경의학회** | Korean Society of Occupational and Environmental Medicine | 직업병 인정기준; 근골격계 부담작업 평가 | https://www.ksoem.or.kr |
| K7 | **대한가정의학회 (전체)** | Korean Academy of Family Medicine (KAFM) | 한국인 건강검진 권고안 (Periodic Health Exam); 성인예방접종 권고; 금연 (sub 있음) | https://www.kafm.or.kr |
| K8 | **대한임상병리학회·진단검사의학회** | Korean Society for Laboratory Medicine | 임상화학 정상치 표준; 응급검사 critical value 권고 | https://www.kslm.org |
| K9 | **대한응급의학회** | Korean Society of Emergency Medicine (KSEM) | 외상소생술 (KTLS); 한국형 응급환자 분류 (KTAS) 매뉴얼 | https://www.emergency.or.kr |
| K10 | **대한임상수면학회 / 대한수면학회 (sub)** | Korean Sleep Society | OSA·불면증 진단·치료 권고 (수면학회는 1개만 cover) | https://www.sleepnet.or.kr |
| K11 | **대한소아청소년과학회 (모학회)** | Korean Pediatric Society (KPS) | 소아 표준 예방접종; 영아 영양 권고 | https://www.pediatrics.or.kr |
| K12 | **대한안과 sub: 한국사시소아안과학회** | KAPOS | 약시·사시 진료지침 | https://www.kapos.or.kr |
| K13 | **대한치과의사협회 (의·치 협진 영역)** | Korean Dental Association | 항응고제 환자 발치·BRONJ | https://www.kda.or.kr |
| K14 | **대한임상독성학회** | Korean Society of Clinical Toxicology | 한국형 중독 진료지침 (paracetamol·organophosphate·CO 등) | https://www.kct.or.kr |
| K15 | **대한산업의학회·대한직업환경의학회** | (위 K6과 통합) | — | — |

> **권장 우선순위**: P0 = K3 (KMAP), K9 (KTAS·KTLS — 인턴 필수), K14 (중독). P1 = K1, K2, K7, K11. P2 = 나머지.

### 1.2 미국

#### Cover 됨
ACC, AHA, ADA, IDSA, NCCN, ASH, ATS, ASCO, ACP, AAN, ATA, AGA(1), ACG(1), AASLD(1), SCCM(2), AAFP (없음).

#### **빠진 핵심 학회 (미국)**

| # | 학회 | 풀네임 | 대표 가이드라인 (1-3) | URL |
|---|---|---|---|---|
| U1 | **AAFP** | American Academy of Family Physicians | Choosing Wisely; AFP Clinical Recommendations | https://www.aafp.org/family-physician/patient-care/clinical-recommendations.html |
| U2 | **AAP** | American Academy of Pediatrics | Bright Futures; Hyperbilirubinemia 2022; Otitis Media 2013 | https://publications.aap.org/aapbooks |
| U3 | **ACOG** | American College of Obstetricians and Gynecologists | Gestational Diabetes; Preeclampsia; Cervical Cancer Screening | https://www.acog.org/clinical |
| U4 | **AACE** | American Assoc of Clinical Endocrinology | Diabetes Algorithm; Obesity; Thyroid Nodule (ATA 있음, AACE 없음) | https://pro.aace.com/clinical-guidance |
| U5 | **ASA** | American Society of Anesthesiologists | Difficult Airway 2022; Preoperative Fasting; Standards for Basic Monitoring | https://www.asahq.org/standards-and-practice-parameters |
| U6 | **AANS/CNS** | American Association of Neurological Surgeons | TBI Severe (Brain Trauma Foundation); Cervical Spine; SAH | https://www.cns.org/guidelines |
| U7 | **AUA** | American Urological Association | BPH; Localized Prostate Cancer; Stone Disease; Microhematuria | https://www.auanet.org/guidelines-and-quality |
| U8 | **APA** | American Psychiatric Association | MDD 2010 (with 2024 update); Schizophrenia 2020; Alzheimer's | https://www.psychiatry.org/psychiatrists/practice/clinical-practice-guidelines |
| U9 | **AAOS** | American Academy of Orthopaedic Surgeons | Hip Fracture; Knee OA; Rotator Cuff; ACL | https://www.aaos.org/quality/quality-programs/ |
| U10 | **ACR (Rheumatology)** | American College of Rheumatology | RA 2021; Lupus Nephritis; Gout 2020; Vasculitis 2021 | https://rheumatology.org/clinical-practice-guidelines |
| U11 | **ACR (Radiology) — Appropriateness Criteria** | American College of Radiology | Imaging Appropriateness — 200+ topics (가장 많이 인용) | https://acsearch.acr.org |
| U12 | **SHM** | Society of Hospital Medicine | Glycemic Control inpatient; VTE prophylaxis; Choosing Wisely hospitalist | https://www.hospitalmedicine.org |
| U13 | **CDC** | Centers for Disease Control | Adult/Child Immunization Schedule; STI Treatment 2021; Hepatitis Screening | https://www.cdc.gov/vaccines/schedules / https://www.cdc.gov/std/treatment-guidelines |
| U14 | **USPSTF** | US Preventive Services Task Force | A/B grade screening recs (Cancer screening, Statins, Aspirin) | https://www.uspreventiveservicestaskforce.org/uspstf/recommendation-topics |
| U15 | **AGA / ACG (확장)** | American Gastroenterological Assoc / American College of Gastroenterology | IBS 2021; GERD 2022; CRC Screening; H. pylori (한국 가이드라인 있음) | https://gastro.org / https://gi.org/guidelines |
| U16 | **AASLD (확장)** | American Assoc for Study of Liver Diseases | HCC 2023; HBV 2018; HCV 2023 (Hepatitis C Co-guidance) | https://www.aasld.org/practice-guidelines |
| U17 | **NCCN (확장)** | NCCN | 현재 5개. NCCN은 60+ 종양; 대장암·유방·폐·전립선·림프종·CML/AML/MM 등 P0 누락 | https://www.nccn.org/guidelines/category_1 |
| U18 | **AHRQ / SCCM (확장)** | — | Sepsis Bundle; ICU Liberation (ABCDEF) | https://www.sccm.org/Clinical-Resources/Guidelines |

> **P0**: U1 AAFP (의대생 1차 ref), U13 CDC (감염·예방접종), U14 USPSTF, U17 NCCN 확장, U3 ACOG. **P1**: U2, U5, U7, U10, U11, U15. **P2**: 나머지.

### 1.3 유럽

#### Cover 됨
ESC (36), EASL (5), EULAR (4), ERS (1, ATS와 공동), ESPEN (2), NICE (7, 영국).

#### **빠진 핵심 학회 (유럽)**

| # | 학회 | 풀네임 | 대표 가이드라인 (1-3) | URL |
|---|---|---|---|---|
| E1 | **ESH** | European Society of Hypertension | ESH 2023 Hypertension (ESC와 별개·세부 더 자세) | https://www.eshonline.org/guidelines |
| E2 | **EAU** | European Association of Urology | Prostate Cancer; BPH; Urolithiasis (매년 갱신, EAU pocket guide 의대생 popular) | https://uroweb.org/guidelines |
| E3 | **EHA** | European Hematology Association | AML 2022; ALL; CML (ELN); ITP; CLL | https://ehaweb.org/education/guidelines/ |
| E4 | **EASD** | European Association for the Study of Diabetes | EASD/ADA Consensus T2D 2022; Hyperglycemia in HF | https://www.easd.org/publications |
| E5 | **ESPGHAN** | European Society for Pediatric Gastroenterology, Hepatology and Nutrition | CD 2022; H. pylori pediatric; GERD pediatric | https://www.espghan.org/knowledge-center |
| E6 | **ESICM** | European Society of Intensive Care Medicine | Surviving Sepsis (SCCM 공동); ARDS Berlin definition; Acute Kidney Injury ICU | https://www.esicm.org/resources/guidelines |
| E7 | **ESCMID** | European Society of Clinical Microbiology and Infectious Diseases | C. difficile 2021; Candidemia; HAP/VAP (ATS/IDSA 공동) | https://www.escmid.org/research_projects/guidelines/ |
| E8 | **ESHRE** | European Society of Human Reproduction and Embryology | PCOS 2023; Endometriosis 2022; Recurrent Pregnancy Loss | https://www.eshre.eu/Guidelines-and-Legal |
| E9 | **EAN** | European Academy of Neurology | Status Epilepticus; ALS; Migraine (2024) | https://www.ean.org/research/ean-guidelines |
| E10 | **EAACI** | European Academy of Allergy and Clinical Immunology | Anaphylaxis 2021; Food Allergy; AIT (Allergen Immunotherapy) | https://www.eaaci.org/resources/guidelines.html |
| E11 | **ESOT** | European Society for Organ Transplantation | Kidney Tx; Liver Tx; Donor selection consensus | https://esot.org/guidelines/ |
| E12 | **EAES** | European Association for Endoscopic Surgery | Lap. cholecystectomy; Inguinal hernia (with IEHS); Bariatric | https://eaes.eu/guidelines/ |
| E13 | **ESTS** | European Society of Thoracic Surgeons | Lung Cancer Surgery; Mesothelioma; Esophagectomy | https://www.ests.org/Guidelines |
| E14 | **NICE (확장)** | UK National Institute for Health and Care Excellence | 1500+ NG·CG. P0 = NG28 T2D, NG136 HTN, NG203 CKD, NG222 ACS | https://www.nice.org.uk/guidance |
| E15 | **SIGN** | Scottish Intercollegiate Guidelines Network | Asthma BTS/SIGN; Stable Angina; Stroke | https://www.sign.ac.uk |
| E16 | **ESO** | European Stroke Organisation | AIS 2021; ICH 2014; SAH 2013 | https://eso-stroke.org/eso-guidelines/ |

> **P0**: E1 ESH, E14 NICE 확장, E6 ESICM, E2 EAU. **P1**: E3, E4, E9, E16. **P2**: 나머지.

### 1.4 일본

#### Cover 됨
JCS·JSH·JDS·JSGE·JSN 각 1개 = 총 5개. 사실상 zero.

#### **빠진 핵심 학회 (일본)**

| # | 학회 | 풀네임 | 대표 가이드라인 (1-3) | URL |
|---|---|---|---|---|
| J1 | **JCS (확장)** | Japanese Circulation Society | JCS 2023 HF; JCS 2023 ACS; JCS 2020 AF (Mindsで 공개) | https://www.j-circ.or.jp/cms/wp-content/uploads/ |
| J2 | **JSH (확장)** | Japanese Society of Hypertension | JSH 2019 (현재) → 2024 갱신 예정 | https://www.jpnsh.jp/guideline.html |
| J3 | **JDS (확장)** | Japan Diabetes Society | JDS 治療ガイド 2022-2023; Kumamoto study 후속 | http://www.jds.or.jp/modules/publication/index.php?content_id=4 |
| J4 | **JSN** | Japanese Society of Nephrology | CKD 2023 진료가이드라인; IgA nephropathy 2020; ANCA 관련 | https://jsn.or.jp/medic/guideline/ |
| J5 | **JSGE (확장)** | Japanese Society of Gastroenterology | GERD 2021; FD 2021; IBD 2020; Crohn 2020 | https://www.jsge.or.jp/guideline |
| J6 | **JNS** | Japan Neurosurgical Society | TBI 2019; SAH; Glioma | https://jns.umin.ac.jp/info/guideline.html |
| J7 | **JOA** | Japanese Orthopaedic Association | Lumbar Spinal Stenosis; OA Knee; Cervical Myelopathy (JOA score 발원) | https://www.joa.or.jp/jp/guideline/ |
| J8 | **JSCC** | Japanese Society of Clinical Cytology / 대장암학회 | 大腸癌治療ガイドライン (every 2y) | http://www.jsccr.jp/guideline/ |
| J9 | **JLCS / JLA** | Japan Lung Cancer Society | 肺癌診療ガイドライン (annual) | https://www.haigan.gr.jp/guideline/ |
| J10 | **JSE** | Japan Society for Endoscopy | EGD; Colonoscopy; ESD/EMR | https://www.jges.net/medical/guideline |
| J11 | **JAID/JSC** | Japanese Assoc for Infectious Diseases / 감염학회 | JAID/JSC Guide 항균제 사용; AMR (annual) | https://www.kansensho.or.jp/modules/guidelines/ |
| J12 | **JSDT** | Japanese Society for Dialysis Therapy | HD vital sign; Vascular access; PD | https://www.jsdt.or.jp/guideline.html |
| J13 | **JSPN / 일본정신신경학회** | Japanese Society of Psychiatry and Neurology | 통합실조증 (조현병) 가이드; 우울장애 | https://www.jspn.or.jp/modules/forms/index.php?content_id=20 |
| J14 | **JBCS** | Japanese Breast Cancer Society | 유방암 진료가이드라인 (한국과 stage 분류 비교 빈번) | http://jbcs.xsrv.jp/guideline/ |
| J15 | **JSH (혈액)** | Japanese Society of Hematology | AML; CML; MM (한국 KSH와 cross-ref 자주) | http://www.jshem.or.jp/modules/guideline/ |
| J16 | **JRS** | Japanese Respiratory Society | COPD 2022; Asthma JGL 2021; IPF | https://www.jrs.or.jp/publication/guidelines.html |
| J17 | **JSPS / 소아과** | Japan Pediatric Society | 소아 발열·열성경련 (한국 의료진이 자주 비교) | https://www.jpeds.or.jp/modules/guidelines/ |

> **P0**: J1 JCS, J11 JAID/JSC (한국 KAID와 비교 빈번), J5 JSGE 확장. **P1**: J4, J7, J16. **P2**: 나머지.
> **참고**: 일본은 Minds (https://minds.jcqhc.or.jp) 가 대부분 통합 hub — 학회별로 흩어진 것 대신 Minds 단일 source 도 옵션.

---

## Task 2 — 신기능 발굴

### 2.1 한국 의대생/전공의 워크플로우 추정 (UpToDate / Epocrates / MDCalc / 카카오방 패턴)

| # | 기능 | 사용 빈도 (추정) | 우선순위 | 임팩트 | Risk / 비고 |
|---|---|---|---|---|---|
| F1 | **약물 상호작용 체커 (Korean DRUG-DRUG)** | 매일 (회진 처방) | **P0** | 매우 높음 | KIMS·DUR 라이선스 필요. 식약처 DUR API (의약품안전사용정보) 무료 — 활용 가능. **SaMD 회피**: "정보 제공만, 처방 권고 없음" 면책 필수. |
| F2 | **ICD-10 lookup (한국형, KCD-8)** | 주 3-5회 | **P0** | 높음 | 통계청 KCD 한국질병분류 무료 공개 (Excel/XML). 검색 + favorite + 5자리 코드 확장. 라이선스 안전. |
| F3 | **검사 정상치 calculator (성별·나이별)** | 매일 (lab 해석) | **P0** | 높음 | reference range는 검사실별 다름 → "일반 reference, 본 검사실 값으로 우선" 면책. CBC·LFT·RFT·전해질·pediatric percentile (CDC growth chart). 라이선스 안전 (자체 작성 가능). |
| F4 | **약물 dose adjustment by CrCl/eGFR** | 매일 (입원 환자) | **P0** | 매우 높음 | **고위험 SaMD 영역**. dose 권고 = "권고/시행" 단어 자동 차단 (`recommendationKo: never`). 표시는 "참고용 dose range" 만. 시작은 항생제 10개·NOAC 4개 limited list. |
| F5 | **카카오 채널 봇 통합 (의대생용)** | 주 2-5회 | **P1** | 중-높음 | i Open Builder + GuideOne API. 가이드라인 검색·계산기 호출. PHI 입력 자동 차단. OQ-2 latency 측정 선행. |
| F6 | **의사 면허번호 인증 (의협 API)** | 1회 (onboarding) | **P1** | 중간 | 의협 회원 인증 API 가용성 확인 필요. 대안: 면허번호 입력 + sample MMR 사진 OCR 검증. **본인확인용 PII 보관 X** (해시만). |
| F7 | **회진 슬라이드 자동 생성** | 주 1-2회 | **P2** | 중간 | 환자 case → PPT export. PHI risk 高, v1.0 X (SaMD 회피 원칙 6과 충돌). 키워드/시나리오 템플릿만 제공. |
| F8 | **Anki TSV / CSV export (가이드라인 카드 → 암기 카드)** | 주 1-2회 (학생) | **P1** | 중간 | 가이드라인 핵심 권고 → Anki cloze 변환. 라이선스 안전 (메타데이터+요약). 시험 준비 student stickiness 高. |
| F9 | **Inpatient handoff template** | 매일 (인계) | **P1** | 높음 | I-PASS 형식. 자체 템플릿. PHI 미저장 (local-only, 24h 자동 삭제). |
| F10 | **응급 dose 카드 (소아 weight-based)** | 주 3-5회 (응급실/소아) | **P1** | 높음 | epinephrine 0.01 mg/kg, fluid 20 mL/kg 등. broselow tape 변형. 위험도 高 → "참고용·확인 필수" 강조. |
| F11 | **EKG 판독 도우미 (criteria check-list)** | 주 3-5회 | **P1** | 중-높음 | LBBB·LVH (Sokolow·Cornell)·QT prolongation·STEMI MI 위치 판정 — criteria만 표시, **진단/판독 X**. |
| F12 | **항생제 spectrum chart (인터랙티브)** | 주 2-3회 | **P1** | 중간 | 한국 KAID 가이드라인 + Sanford guide 패턴. table view + 균-항생제 grid. |
| F13 | **PubMed 인라인 검색 (이미 있음)** | 주 1-2회 | done | — | Round 13 완료 (확인). |
| F14 | **표준 약어 사전 (의무기록 약어)** | 주 1-2회 | **P2** | 중간 | KMA 의학용어 표준 약어. 라이선스 OK. |
| F15 | **수술 동의서·임상시험 동의서 템플릿** | 주 1회 | **P2** | 낮음 | 보건복지부 표준 양식 무료. |
| F16 | **임상 case 시나리오 quiz (시험대비)** | 주 3-5회 (학생) | **P1** | 높음 | KMLE/USMLE-style. AI draft + reviewer 사인오프 필수. **답이 진단 권고 아님** (학습용) 명시. |
| F17 | **포켓 reference card export to PDF** | 주 1회 | **P2** | 낮음 | bookmarked 카드 → 1페이지 PDF. 인쇄 가능. |
| F18 | **Voice memo → SOAP 자동 정리** | 매일 (인턴 차트) | **P0 또는 X** | 매우 높음 | **but** PHI 위험 高. v1.0 시 client-side only (no upload), `Whisper.cpp on-device` 또는 X. SaMD 평가 필요. |
| F19 | **Critical lab value 알림** | 매일 (입원) | **P2** | 중간 | EMR 미연동 상태에서는 manual 입력. v2 — EMR 연동 후 의미 있음 (SPEC_EMR_VISION.md). |
| F20 | **의국 단톡방 핵심 검색 (가이드라인 인덱스만 → kakao share)** | 주 3-5회 | **P1** | 높음 | 카드 → kakao share intent. native share API. 마찰 0. |

> **권장 P0 ship 순서 (Round 32-40)**: F2 ICD-10 → F3 정상치 → F1 DUR → F4 dose adjust (limited) → F8 Anki export → F20 카카오 share.

### 2.2 카카오 의사방 빈출 질문 패턴 (추정)

1. "이 약 신기능 안 좋은 환자한테 dose 어떻게?" → F4
2. "ICD-10 코드 뭐야?" → F2
3. "이 lab 정상치가?" (특히 ammonia·lactate·NT-proBNP) → F3
4. "이 약이랑 와파린 같이 써도 돼?" → F1
5. "최신 KSH/KSC 가이드라인 어디서 봐?" → 이미 F010 cover

---

## Task 3 — 점수·계산기 갭

현재: 27 calculators + 3 scores. MDCalc.com ~600개. 한국 매일 사용 P0 30개.

### 3.1 우선순위 30개 (분과별)

#### 순환기 (Cardiology)

| # | 계산기 | 한 줄 설명 | 우선순위 |
|---|---|---|---|
| 1 | **TIMI Risk for UA/NSTEMI** | UA/NSTEMI 14일 사망·MI·urgent revasc 위험 (0-7점) | **P0** |
| 2 | **TIMI Risk for STEMI** | STEMI 30일 사망 (0-14점) | **P0** |
| 3 | ~~**GRACE 2.0 ACS**~~ ✅ Round 41 | ACS 입원중·6개월 사망 (ESC/AHA 권고 — TIMI보다 더 정확) | **P0** |
| 4 | **QTc (Bazett·Fridericia·Framingham·Hodges)** | QT 보정 — 약물 처방 (haloperidol·macrolide·quinolone) 전 필수 | **P0** |
| 5 | **CHA2DS2-VASc + HAS-BLED 동시 dashboard** | AF 항응고 결정 (개별로 있을 수 있음 — pair view 추가) | P1 |
| 6 | **ECG axis (lead I + aVF 사분면)** | LAD/RAD 즉시 판정 | **P0** |
| 7 | **EuroSCORE II** | 심장수술 사망 위험 (흉부외과 전공의 매주) | P1 |
| 8 | **STS Risk Score** | 미국 흉부외과 — TAVR/CABG 결정 | P2 |
| 9 | **Framingham Risk / ASCVD Pooled Cohort** | 10년 ASCVD risk (statin 결정 — 한국지질·동맥경화학회 한국형 KRPM 도 있음) | **P0** |

#### 호흡기 (Pulmonology)

| # | 계산기 | 한 줄 설명 | 우선순위 |
|---|---|---|---|
| 10 | **CURB-65** (있는지 catalog 확인 필요) | CAP 입원·ICU 결정 | **P0** |
| 11 | ~~**PSI / PORT score**~~ ✅ Round 41 | CAP 30일 사망 — IDSA가 CURB보다 선호 | P1 |
| 12 | **BODE Index** | COPD 4년 사망 (FEV1·dyspnea·6MWT·BMI) | P1 |
| 13 | **mMRC dyspnea + CAT** | COPD GOLD ABE 분류 input | **P0** |
| 14 | **A-a gradient + P/F ratio** | hypoxemia 원인 감별·ARDS Berlin | **P0** |

#### 신장 (Nephrology)

| # | 계산기 | 한 줄 설명 | 우선순위 |
|---|---|---|---|
| 15 | **eGFR (CKD-EPI 2021 race-free + MDRD)** | 표준 신기능 평가 | **P0** |
| 16 | **CrCl (Cockcroft-Gault)** | 약물 dose adjust 표준 — F4와 연동 | **P0** |
| 17 | **FENa / FEUrea** | pre-renal vs intrinsic AKI 감별 | **P0** |
| 18 | **Anion Gap + Delta-Delta** | 대사산증 — 이미 있음 가능성 (확인) | P1 |
| 19 | **Corrected Calcium / Corrected Sodium** | albumin·glucose 교정 (인턴 매일) | **P0** |

#### 내분비·당뇨

| # | 계산기 | 한 줄 설명 | 우선순위 |
|---|---|---|---|
| 20 | **HOMA-IR** | 인슐린 저항성 — 한국 metabolic syndrome 연구 표준 | P1 |
| 21 | **Insulin → glucose conversion (TDD·basal-bolus)** | 입원 환자 sliding scale 대체 | P1 |

#### 응급·외상

| # | 계산기 | 한 줄 설명 | 우선순위 |
|---|---|---|---|
| 22 | ~~**NIHSS**~~ ✅ Round 41 | Stroke severity — t-PA 결정 표준 (현재 NEWS2만 있음) | **P0** |
| 23 | ~~**Ottawa Ankle / Knee Rules**~~ ✅ Round 41 (Ankle) | X-ray 필요성 결정 (불필요 영상 줄임) | **P0** |
| 24 | ~~**NEXUS C-spine + Canadian C-spine**~~ ✅ Round 41 (NEXUS) | 외상 환자 cervical X-ray 결정 | **P0** |
| 25 | **Alvarado Score** | 충수염 진단 likelihood | **P0** |
| 26 | **Glasgow-Blatchford + Rockall** | UGI bleed 입원·내시경 우선순위 | **P0** |
| 27 | ~~**PE Wells / PERC / Geneva**~~ ✅ Round 41 (PERC + Geneva 추가) | PE pretest probability — Wells 있음 명시됨 | P1 |

#### 신경

| # | 계산기 | 한 줄 설명 | 우선순위 |
|---|---|---|---|
| 28 | **Hunt-Hess / WFNS for SAH** | SAH grade 의식수준 기반 | P1 |
| 29 | ~~**ICH score**~~ ✅ Round 41 | ICH 30일 사망 (GCS·volume·age·infratentorial·IVH) | **P0** |
| 30 | **FOUR score** | GCS 대안 — 기관삽관 환자에 사용 | P1 |
| 31 | **ABCD2 score** | TIA 후 stroke 위험 | P1 |

#### ICU·중환자

| # | 계산기 | 한 줄 설명 | 우선순위 |
|---|---|---|---|
| 32 | ~~**SOFA / qSOFA**~~ ✅ Round 41 (SOFA) | sepsis-3 정의 표준 — 인턴 매일 | **P0** |
| 33 | ~~**APACHE II**~~ ✅ Round 41 | ICU 입실 24시간 사망 예측 — 한국 ICU rounding 표준 | **P0** |
| 34 | **RASS** | 진정 깊이 평가 (ICU liberation ABCDEF) | P1 |
| 35 | ~~**CAM-ICU**~~ ✅ Round 41 | ICU 섬망 진단 | P1 |
| 36 | **Maddrey DF + MELD-Na (있는지 확인)** | 알코올성 간염·간이식 우선순위 | **P0** |

#### 외과·소아·기타

| # | 계산기 | 한 줄 설명 | 우선순위 |
|---|---|---|---|
| 37 | ~~**Apgar Score**~~ ✅ Round 41 | 신생아 1·5·10분 활력 | **P0** (소아·산부인과 인턴) |
| 38 | **Westley Croup Score** | 소아 croup 중증도 | P2 |
| 39 | **Boston Bowel Prep Scale** | colonoscopy 전 장청결도 | P2 |
| 40 | **Pediatric weight-based fluid (Holliday-Segar)** | 4-2-1 룰 maintenance fluid | **P0** |

> **P0 30개 ship 우선순위** (Round 32-50, 분과별 균등):
> 1. NIHSS, 2. SOFA/qSOFA, 3. APACHE II, 4. eGFR (CKD-EPI 2021), 5. CrCl (CG), 6. ICH score, 7. Alvarado, 8. Ottawa Ankle/Knee, 9. NEXUS C-spine, 10. Glasgow-Blatchford, 11. ECG axis, 12. QTc all-formula, 13. TIMI UA/STEMI, 14. GRACE 2.0, 15. CURB-65, 16. mMRC+CAT, 17. A-a gradient, 18. FENa/FEUrea, 19. Corrected Ca/Na, 20. ASCVD/Framingham, 21. ICD-10 link 통합, 22. Apgar, 23. Holliday-Segar, 24. MELD-Na (확인), 25. Maddrey DF, 26. ABCD2, 27. EuroSCORE II, 28. PSI, 29. HOMA-IR, 30. Hunt-Hess.

### 3.2 한국 특이 score (international DB에 잘 없음)

| # | 점수 | 근거 학회 | 우선순위 |
|---|---|---|---|
| K-SC1 | **KTAS (한국형 응급환자 분류)** | 응급의학회 | **P0** (한국 응급실 표준) |
| K-SC2 | **KMAP-DD/BP/SCZ (정신건강의학회 알고리듬)** | 정신약물학회/우울조울병학회 | **P0** (catalog 1개 있음 — interactive 화 권장) |
| K-SC3 | **KCD-8 코드 mapping (ICD-10 한국형)** | 통계청 | **P0** (F2와 연동) |
| K-SC4 | **한국형 CV risk (KRPM)** | 한국지질·동맥경화학회 | P1 |
| K-SC5 | **한국형 fatty liver index (K-NAFLD)** | 대한간학회 | P2 |

---

## 다음 한 걸음 (orchestrator 권장)

1. **Round 32**: 학회 갭 P0 = K3 KMAP·K9 KSEM·U13 CDC·U14 USPSTF·E1 ESH·J1 JCS 확장. 약 25개 신규 가이드라인 메타데이터.
2. **Round 33**: 계산기 P0 1차 batch (10개) — NIHSS·SOFA·qSOFA·APACHE II·eGFR·CrCl·ICH·Alvarado·Ottawa·QTc.
3. **Round 34**: 신기능 F2 ICD-10 lookup (KCD-8 무료 데이터) — content-curator + mobile-dev 협업.
4. **Round 35**: F3 검사 정상치 + F8 Anki export (low-risk·high-stickiness).
5. **Round 36+**: F1 DUR (식약처 API 검증 필요 — partnership-coordinator), F4 dose-adjust (limited 10 항생제 + 4 NOAC, clinical-validator 사인오프 필수).

---

## 참고 출처

- 한국 학회 명단: 대한의학회 회원학회 33개 전문과목학회 (https://www.kams.or.kr).
- MDCalc 카탈로그: https://www.mdcalc.com (~600 calculators, 무료 web).
- 일본 가이드라인 hub: Minds (https://minds.jcqhc.or.jp).
- 미국 NCCN 무료 회원: https://www.nccn.org/professionals/physician_gls/default.aspx.
- 식약처 DUR OpenAPI: https://www.data.go.kr (의약품안전사용서비스).
- 통계청 KCD-8: https://kssc.kostat.go.kr.

> **legal note**: 본 문서는 메타데이터·URL 후보만 list 함. 실제 가이드라인 본문은 docs/LEGAL.md §5 + GUIDELINE_LICENSE_TIERS.md 의 license tier 따라 deep-link 만 보유. 본 research 자체는 콘텐츠 변경 아님 — clinical-validator 사인오프 불필요.
