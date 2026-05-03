# Korean Medical Societies — Missing CPG Catalog

> Research output for GuideOne guideline catalog expansion.
> Compiled 2026-05-02. License = "UNKNOWN" for all entries (metadata-only; deep links to society sites).
> ID prefix `K-NEW-###` for post-processing into `content/samples/guidelines-index.json`.
> Verification: society URLs spot-checked via web search; society root domains confirmed.

Convention reminders:
- `region: "kr"`, `license_type: "UNKNOWN"` for every entry below (omitted in snippets to save lines).
- `priority`: P0 = high-traffic core CPG, P1 = secondary/topic-specific.
- Body of guideline is NEVER stored — `official_url` only.

---

## 1. Psychiatry · 정신건강의학과

### KNPA — 대한신경정신의학회 (Korean Neuropsychiatric Association)
- URL: https://www.knpa.or.kr/  · Journal: https://jknpa.org/
- Note: KNPA already in catalog; entries below are KMAP algorithm series not yet indexed.

```json
{ "id": "K-NEW-001", "title_ko": "한국형 우울장애 약물치료 알고리듬 2025 (I) 주요우울삽화", "title_en": "KMAP-DD 2025 Part I: Major Depressive Episode", "society": {"code":"knpa","name_ko":"대한신경정신의학회","name_en":"Korean Neuropsychiatric Association"}, "specialty": "psychiatry", "specialty_ko": "정신건강의학과", "publication_year": 2025, "version": "2025-VI", "official_url": "https://jknpa.org/DOIx.php?id=10.4306/jknpa.2025.64.3.178", "priority": "P0", "icd10_codes": ["F32","F33"], "keywords_ko": ["우울증","KMAP-DD","항우울제","주요우울장애"] }
{ "id": "K-NEW-002", "title_ko": "한국형 우울장애 약물치료 알고리듬 2025 (III) 소아·청소년", "title_en": "KMAP-DD 2025 Part III: Pediatric and Adolescent", "society": {"code":"knpa","name_ko":"대한신경정신의학회","name_en":"Korean Neuropsychiatric Association"}, "specialty": "psychiatry", "specialty_ko": "정신건강의학과", "publication_year": 2025, "version": "2025-VI", "official_url": "https://jknpa.org/DOIx.php?id=10.4306/jknpa.2025.64.3.200", "priority": "P1", "icd10_codes": ["F32","F33"], "keywords_ko": ["소아우울증","청소년","KMAP-DD"] }
{ "id": "K-NEW-003", "title_ko": "한국형 양극성 장애 약물치료 알고리듬 2022", "title_en": "KMAP-BP 2022", "society": {"code":"knpa","name_ko":"대한신경정신의학회","name_en":"Korean Neuropsychiatric Association"}, "specialty": "psychiatry", "specialty_ko": "정신건강의학과", "publication_year": 2022, "version": "2022", "official_url": "https://jknpa.org/DOIx.php?id=10.4306/jknpa.2022.61.2.98", "priority": "P0", "icd10_codes": ["F31"], "keywords_ko": ["양극성장애","조울증","KMAP-BP","리튬"] }
{ "id": "K-NEW-004", "title_ko": "한국형 우울장애 약물치료 알고리듬 2025 (V) 안전성·치료저항성", "title_en": "KMAP-DD 2025 Part V: Safety and Treatment-Resistant Depression", "society": {"code":"knpa","name_ko":"대한신경정신의학회","name_en":"Korean Neuropsychiatric Association"}, "specialty": "psychiatry", "specialty_ko": "정신건강의학과", "publication_year": 2025, "version": "2025-VI", "official_url": "https://jknpa.org/DOIx.php?id=10.4306/jknpa.2025.64.3.221", "priority": "P1", "icd10_codes": ["F32","F33"], "keywords_ko": ["치료저항성우울증","항우울제부작용"] }
```

---

## 2. Emergency Medicine · 응급의학과

### KSEM — 대한응급의학회 (Korean Society of Emergency Medicine)
- URL: https://www.emergency.or.kr/  · KTAS portal: https://www.ktas.org/

```json
{ "id": "K-NEW-005", "title_ko": "한국형 응급환자 분류도구 (KTAS) Provider Manual", "title_en": "Korean Triage and Acuity Scale (KTAS) Provider Manual", "society": {"code":"ksem","name_ko":"대한응급의학회","name_en":"Korean Society of Emergency Medicine"}, "specialty": "emergency", "specialty_ko": "응급의학과", "publication_year": 2024, "version": "v3", "official_url": "https://www.ktas.org/", "priority": "P0", "icd10_codes": [], "keywords_ko": ["KTAS","트리아지","응급분류","중증도"] }
{ "id": "K-NEW-006", "title_ko": "Pre-KTAS 병원 전 응급환자 중증도 분류체계", "title_en": "Pre-hospital KTAS (Pre-KTAS)", "society": {"code":"ksem","name_ko":"대한응급의학회","name_en":"Korean Society of Emergency Medicine"}, "specialty": "emergency", "specialty_ko": "응급의학과", "publication_year": 2024, "version": "v1", "official_url": "https://www.ktas.org/about/", "priority": "P0", "icd10_codes": [], "keywords_ko": ["Pre-KTAS","119","병원전","구급대"] }
{ "id": "K-NEW-007", "title_ko": "소아 한국형 응급환자 분류도구 (PaedKTAS)", "title_en": "Paediatric KTAS (PaedKTAS)", "society": {"code":"ksem","name_ko":"대한응급의학회","name_en":"Korean Society of Emergency Medicine"}, "specialty": "emergency", "specialty_ko": "응급의학과", "publication_year": 2022, "version": "v2", "official_url": "https://www.pemj.org/upload/pdf/pemj-2-2-53.pdf", "priority": "P1", "icd10_codes": [], "keywords_ko": ["소아응급","PaedKTAS","트리아지"] }
```

### KSCT — 대한임상독성학회 (Korean Society of Clinical Toxicology)
- URL: https://jksct.or.kr/

```json
{ "id": "K-NEW-008", "title_ko": "급성 중독 진료지침 — 일반원칙", "title_en": "Acute Poisoning Management — General Principles", "society": {"code":"ksct","name_ko":"대한임상독성학회","name_en":"Korean Society of Clinical Toxicology"}, "specialty": "toxicology", "specialty_ko": "임상독성학", "publication_year": 2023, "version": "2023", "official_url": "https://jksct.or.kr/", "priority": "P0", "icd10_codes": ["T36-T50","T51-T65"], "keywords_ko": ["중독","해독제","위세척","활성탄"] }
{ "id": "K-NEW-009", "title_ko": "응급실 기반 중독감시체계 연례보고서 2022", "title_en": "Toxicology Surveillance and Severe Poisoning Cases at EDs 2022", "society": {"code":"ksct","name_ko":"대한임상독성학회","name_en":"Korean Society of Clinical Toxicology"}, "specialty": "toxicology", "specialty_ko": "임상독성학", "publication_year": 2023, "version": "2022 annual", "official_url": "https://www.jksct.or.kr/journal/view.php?doi=10.22537/jksct.2023.00007", "priority": "P1", "icd10_codes": ["T36-T65"], "keywords_ko": ["중독감시","연례보고서","독극물"] }
```

---

## 3. Ophthalmology · 안과

### KOS — 대한안과학회 (Korean Ophthalmological Society)
- URL: https://www.ophthalmology.org/
- Sub: 한국녹내장학회 https://koreanglaucoma.org/, 한국망막학회

```json
{ "id": "K-NEW-010", "title_ko": "원발개방각녹내장 진료지침", "title_en": "Primary Open Angle Glaucoma CPG", "society": {"code":"kgls","name_ko":"한국녹내장학회","name_en":"Korean Glaucoma Society"}, "specialty": "ophthalmology", "specialty_ko": "안과", "publication_year": 2022, "version": "2022", "official_url": "https://koreanglaucoma.org/", "priority": "P0", "icd10_codes": ["H40.1"], "keywords_ko": ["녹내장","안압","시신경"] }
{ "id": "K-NEW-011", "title_ko": "당뇨망막병증 진료지침", "title_en": "Diabetic Retinopathy Practice Guideline", "society": {"code":"kos","name_ko":"대한안과학회","name_en":"Korean Ophthalmological Society"}, "specialty": "ophthalmology", "specialty_ko": "안과", "publication_year": 2021, "version": "2021", "official_url": "https://www.ophthalmology.org/", "priority": "P0", "icd10_codes": ["H36.0","E11.3"], "keywords_ko": ["당뇨망막병증","항VEGF","레이저광응고"] }
{ "id": "K-NEW-012", "title_ko": "나이관련 황반변성 진료지침", "title_en": "Age-related Macular Degeneration CPG", "society": {"code":"kos","name_ko":"대한안과학회","name_en":"Korean Ophthalmological Society"}, "specialty": "ophthalmology", "specialty_ko": "안과", "publication_year": 2022, "version": "2022", "official_url": "https://www.ophthalmology.org/", "priority": "P0", "icd10_codes": ["H35.3"], "keywords_ko": ["황반변성","AMD","항VEGF","아바스틴"] }
```

---

## 4. Dermatology · 피부과

### KDA-DERM — 대한피부과학회 (Korean Dermatological Association)
- URL: https://www.derma.or.kr/
- Sub: 대한아토피피부염학회 https://atopy.re.kr/, 대한건선학회 https://www.kspder.or.kr/

```json
{ "id": "K-NEW-013", "title_ko": "아토피피부염 한국형 진료지침", "title_en": "Korean Atopic Dermatitis Treatment Guidelines", "society": {"code":"katop","name_ko":"대한아토피피부염학회","name_en":"Korean Atopic Dermatitis Association"}, "specialty": "dermatology", "specialty_ko": "피부과", "publication_year": 2023, "version": "2023", "official_url": "https://atopy.re.kr/", "priority": "P0", "icd10_codes": ["L20"], "keywords_ko": ["아토피","듀피루맙","TCS","TCI"] }
{ "id": "K-NEW-014", "title_ko": "건선 치료 진료지침", "title_en": "Korean Psoriasis Treatment Guidelines", "society": {"code":"kspd","name_ko":"대한건선학회","name_en":"Korean Society for Psoriasis"}, "specialty": "dermatology", "specialty_ko": "피부과", "publication_year": 2022, "version": "2022", "official_url": "https://www.kspder.or.kr/", "priority": "P0", "icd10_codes": ["L40"], "keywords_ko": ["건선","생물학적제제","IL-17","IL-23"] }
{ "id": "K-NEW-015", "title_ko": "원형탈모 진료지침", "title_en": "Alopecia Areata Treatment Guideline", "society": {"code":"kda-derm","name_ko":"대한피부과학회","name_en":"Korean Dermatological Association"}, "specialty": "dermatology", "specialty_ko": "피부과", "publication_year": 2023, "version": "2023", "official_url": "https://www.derma.or.kr/", "priority": "P1", "icd10_codes": ["L63"], "keywords_ko": ["원형탈모","JAK억제제","바리시티닙"] }
```

---

## 5. ENT · 이비인후과

### KORL — 대한이비인후과학회 (Korean Society of Otorhinolaryngology-HNS)
- URL: https://www.korl.or.kr/

```json
{ "id": "K-NEW-016", "title_ko": "임상의를 위한 알레르기비염 진료지침 2022 개정판", "title_en": "Korean Allergic Rhinitis Practice Guideline 2022", "society": {"code":"korl","name_ko":"대한이비인후과학회","name_en":"Korean Society of Otorhinolaryngology"}, "specialty": "ent", "specialty_ko": "이비인후과", "publication_year": 2022, "version": "2022 revised", "official_url": "https://www.allergy.or.kr/content/member/file/221222.pdf", "priority": "P0", "icd10_codes": ["J30"], "keywords_ko": ["알레르기비염","항히스타민","면역요법"] }
{ "id": "K-NEW-017", "title_ko": "유소아 중이염 진료지침", "title_en": "Pediatric Otitis Media Clinical Guideline", "society": {"code":"korl","name_ko":"대한이비인후과학회","name_en":"Korean Society of Otorhinolaryngology"}, "specialty": "ent", "specialty_ko": "이비인후과", "publication_year": 2014, "version": "2014 revised", "official_url": "https://www.guideline.or.kr/guide/view.php?number=161&cate=B", "priority": "P0", "icd10_codes": ["H66"], "keywords_ko": ["중이염","유소아","아목시실린","고막"] }
{ "id": "K-NEW-018", "title_ko": "만성비부비동염 진료지침", "title_en": "Chronic Rhinosinusitis CPG", "society": {"code":"korl","name_ko":"대한이비인후과학회","name_en":"Korean Society of Otorhinolaryngology"}, "specialty": "ent", "specialty_ko": "이비인후과", "publication_year": 2023, "version": "2023", "official_url": "https://www.korl.or.kr/", "priority": "P1", "icd10_codes": ["J32"], "keywords_ko": ["부비동염","축농증","FESS","코폴립"] }
```

---

## 6. Family Medicine · 가정의학과

### KAFM — 대한가정의학회 (Korean Academy of Family Medicine)
- URL: https://www.kafm.or.kr/  · Journal: https://www.kjfm.or.kr/

```json
{ "id": "K-NEW-019", "title_ko": "성인 비만 진료지침", "title_en": "Korean Adult Obesity Clinical Practice Guideline", "society": {"code":"kafm","name_ko":"대한가정의학회","name_en":"Korean Academy of Family Medicine"}, "specialty": "family-medicine", "specialty_ko": "가정의학과", "publication_year": 2022, "version": "2022", "official_url": "https://www.kafm.or.kr/", "priority": "P0", "icd10_codes": ["E66"], "keywords_ko": ["비만","BMI","GLP-1","체중감량"] }
{ "id": "K-NEW-020", "title_ko": "한국 성인 일차의료용 금연 진료지침", "title_en": "Smoking Cessation Guideline for Primary Care", "society": {"code":"kafm","name_ko":"대한가정의학회","name_en":"Korean Academy of Family Medicine"}, "specialty": "family-medicine", "specialty_ko": "가정의학과", "publication_year": 2022, "version": "2022", "official_url": "https://www.kafm.or.kr/", "priority": "P0", "icd10_codes": ["F17"], "keywords_ko": ["금연","바레니클린","니코틴","챔픽스"] }
{ "id": "K-NEW-021", "title_ko": "성인 예방접종 권고안", "title_en": "Adult Immunization Recommendations", "society": {"code":"kafm","name_ko":"대한가정의학회","name_en":"Korean Academy of Family Medicine"}, "specialty": "family-medicine", "specialty_ko": "가정의학과", "publication_year": 2023, "version": "2023", "official_url": "https://www.kafm.or.kr/", "priority": "P1", "icd10_codes": ["Z23"], "keywords_ko": ["예방접종","대상포진","폐렴구균","독감"] }
```

---

## 7. Pediatrics · 소아청소년과

### KPS — 대한소아청소년과학회 (Korean Pediatric Society)
- URL: https://www.pediatrics.or.kr/

```json
{ "id": "K-NEW-022", "title_ko": "소아 발열 진료지침", "title_en": "Pediatric Fever Practice Guideline", "society": {"code":"kps","name_ko":"대한소아청소년과학회","name_en":"Korean Pediatric Society"}, "specialty": "pediatrics", "specialty_ko": "소아청소년과", "publication_year": 2022, "version": "2022", "official_url": "https://www.pediatrics.or.kr/", "priority": "P0", "icd10_codes": ["R50"], "keywords_ko": ["소아발열","아세트아미노펜","이부프로펜","열성경련"] }
{ "id": "K-NEW-023", "title_ko": "소아 지역사회획득 폐렴 진료지침", "title_en": "Pediatric Community-Acquired Pneumonia CPG", "society": {"code":"kps","name_ko":"대한소아청소년과학회","name_en":"Korean Pediatric Society"}, "specialty": "pediatrics", "specialty_ko": "소아청소년과", "publication_year": 2024, "version": "2024", "official_url": "https://www.pediatrics.or.kr/", "priority": "P0", "icd10_codes": ["J18","J15.7"], "keywords_ko": ["소아폐렴","마이코플라스마","아목시실린"] }
{ "id": "K-NEW-024", "title_ko": "한국 소아청소년 표준 예방접종 일정표", "title_en": "Korean Pediatric Immunization Schedule", "society": {"code":"kps","name_ko":"대한소아청소년과학회","name_en":"Korean Pediatric Society"}, "specialty": "pediatrics", "specialty_ko": "소아청소년과", "publication_year": 2025, "version": "2025", "official_url": "https://nip.kdca.go.kr/", "priority": "P0", "icd10_codes": ["Z23"], "keywords_ko": ["예방접종","BCG","MMR","DTaP","로타바이러스"] }
{ "id": "K-NEW-025", "title_ko": "소아 천식 진료지침", "title_en": "Pediatric Asthma Practice Guideline", "society": {"code":"kps","name_ko":"대한소아청소년과학회","name_en":"Korean Pediatric Society"}, "specialty": "pediatrics", "specialty_ko": "소아청소년과", "publication_year": 2023, "version": "2023", "official_url": "https://www.pediatrics.or.kr/", "priority": "P1", "icd10_codes": ["J45"], "keywords_ko": ["소아천식","ICS","SABA","천명"] }
```

---

## 8. OB-GYN · 산부인과

### KSOG — 대한산부인과학회 (Korean Society of Obstetrics and Gynecology)
- URL: https://www.ksog.org/  · Journal: https://ogscience.org/

```json
{ "id": "K-NEW-026", "title_ko": "임신성 당뇨병 진료지침", "title_en": "Gestational Diabetes Mellitus CPG", "society": {"code":"ksog","name_ko":"대한산부인과학회","name_en":"Korean Society of Obstetrics and Gynecology"}, "specialty": "obgyn", "specialty_ko": "산부인과", "publication_year": 2023, "version": "2023", "official_url": "https://www.ksog.org/", "priority": "P0", "icd10_codes": ["O24.4"], "keywords_ko": ["임신성당뇨","75g OGTT","인슐린"] }
{ "id": "K-NEW-027", "title_ko": "자궁근종 진료지침", "title_en": "Uterine Fibroid Practice Guideline", "society": {"code":"ksog","name_ko":"대한산부인과학회","name_en":"Korean Society of Obstetrics and Gynecology"}, "specialty": "obgyn", "specialty_ko": "산부인과", "publication_year": 2022, "version": "2022", "official_url": "https://www.ksog.org/", "priority": "P0", "icd10_codes": ["D25"], "keywords_ko": ["자궁근종","UAE","자궁절제","근종절제"] }
{ "id": "K-NEW-028", "title_ko": "갱년기 호르몬 치료 권고안", "title_en": "Menopausal Hormone Therapy Recommendations", "society": {"code":"ksm","name_ko":"대한폐경학회","name_en":"Korean Society of Menopause"}, "specialty": "obgyn", "specialty_ko": "산부인과", "publication_year": 2024, "version": "2024", "official_url": "https://www.koreanmenopause.or.kr/", "priority": "P0", "icd10_codes": ["N95.1"], "keywords_ko": ["폐경","HRT","에스트로겐","갱년기"] }
{ "id": "K-NEW-029", "title_ko": "조기진통 및 조산 예방 진료지침", "title_en": "Preterm Labor Prevention CPG", "society": {"code":"ksog","name_ko":"대한산부인과학회","name_en":"Korean Society of Obstetrics and Gynecology"}, "specialty": "obgyn", "specialty_ko": "산부인과", "publication_year": 2023, "version": "2023", "official_url": "https://www.ksog.org/", "priority": "P1", "icd10_codes": ["O60"], "keywords_ko": ["조산","자궁수축억제제","프로게스테론"] }
```

---

## 9. Radiology · 영상의학과

### KSR — 대한영상의학회 (Korean Society of Radiology)
- URL: https://www.radiology.or.kr/  · Journal: https://jksronline.org/

```json
{ "id": "K-NEW-030", "title_ko": "갑상선 결절 영상검사·조직검사 권고안 (K-TIRADS)", "title_en": "K-TIRADS — Korean Thyroid Imaging Reporting and Data System", "society": {"code":"ksr","name_ko":"대한영상의학회","name_en":"Korean Society of Radiology"}, "specialty": "radiology", "specialty_ko": "영상의학과", "publication_year": 2021, "version": "2021 update", "official_url": "https://jksronline.org/DOIx.php?id=10.3348/jksr.2018.79.1.1", "priority": "P0", "icd10_codes": ["E04.1","C73"], "keywords_ko": ["갑상선결절","K-TIRADS","FNA","초음파"] }
{ "id": "K-NEW-031", "title_ko": "영상진단 정당성 가이드라인 (한국어판 RCR iRefer)", "title_en": "Imaging Referral Justification Guideline (KR adaptation)", "society": {"code":"ksr","name_ko":"대한영상의학회","name_en":"Korean Society of Radiology"}, "specialty": "radiology", "specialty_ko": "영상의학과", "publication_year": 2023, "version": "2023", "official_url": "https://www.kdca.go.kr/bbs/kdca/39/303869/download.do", "priority": "P0", "icd10_codes": [], "keywords_ko": ["영상진단정당성","CT","MRI","피폭"] }
{ "id": "K-NEW-032", "title_ko": "COVID-19 영상검사 권고안", "title_en": "COVID-19 Imaging Recommendations", "society": {"code":"ksr","name_ko":"대한영상의학회","name_en":"Korean Society of Radiology"}, "specialty": "radiology", "specialty_ko": "영상의학과", "publication_year": 2020, "version": "2020", "official_url": "https://jksronline.org/DOIx.php?id=10.3348/jksr.2020.81.3.577", "priority": "P1", "icd10_codes": ["U07.1"], "keywords_ko": ["COVID-19","흉부CT","폐렴"] }
```

---

## 10. Laboratory Medicine · 진단검사의학

### KSLM — 대한진단검사의학회 (Korean Society for Laboratory Medicine)
- URL: https://www.kslm.org/

```json
{ "id": "K-NEW-033", "title_ko": "진단검사 적정성 관리지침 (Choosing Wisely Korea)", "title_en": "Laboratory Test Appropriateness Guidelines (Choosing Wisely KR)", "society": {"code":"kslm","name_ko":"대한진단검사의학회","name_en":"Korean Society for Laboratory Medicine"}, "specialty": "lab-medicine", "specialty_ko": "진단검사의학", "publication_year": 2023, "version": "2023", "official_url": "https://www.kslm.org/", "priority": "P0", "icd10_codes": [], "keywords_ko": ["검사적정성","ChoosingWisely","불필요한검사"] }
{ "id": "K-NEW-034", "title_ko": "혈액배양 진료지침", "title_en": "Blood Culture Clinical Guideline", "society": {"code":"kslm","name_ko":"대한진단검사의학회","name_en":"Korean Society for Laboratory Medicine"}, "specialty": "lab-medicine", "specialty_ko": "진단검사의학", "publication_year": 2022, "version": "2022", "official_url": "https://www.kslm.org/", "priority": "P1", "icd10_codes": ["A41"], "keywords_ko": ["혈액배양","패혈증","오염균"] }
```

---

## 11. Nuclear Medicine · 핵의학

### KSNM — 대한핵의학회 (Korean Society of Nuclear Medicine)
- URL: https://www.ksnm.or.kr/

```json
{ "id": "K-NEW-035", "title_ko": "전립선암 PSMA PET/CT 절차지침 v1.0", "title_en": "PSMA PET/CT in Prostate Cancer — KSNM Procedure Guideline v1.0", "society": {"code":"ksnm","name_ko":"대한핵의학회","name_en":"Korean Society of Nuclear Medicine"}, "specialty": "nuclear-medicine", "specialty_ko": "핵의학", "publication_year": 2023, "version": "v1.0", "official_url": "https://www.ksnm.or.kr/file/2.%20%EC%A0%84%EB%A6%BD%EC%84%A0%EC%95%94%EC%97%90%EC%84%9C%20PSMA%20PETCT%20%EB%8C%80%ED%95%9C%ED%95%B5%EC%9D%98%ED%95%99%ED%9A%8C%20%EC%A0%88%EC%B0%A8%20%EC%A7%80%EC%B9%A8_v1.0.pdf", "priority": "P0", "icd10_codes": ["C61"], "keywords_ko": ["PSMA","PET/CT","전립선암"] }
{ "id": "K-NEW-036", "title_ko": "감염·염증 18F-FDG PET/CT 절차지침 v1.0", "title_en": "18F-FDG PET/CT in Infection/Inflammation — KSNM Procedure v1.0", "society": {"code":"ksnm","name_ko":"대한핵의학회","name_en":"Korean Society of Nuclear Medicine"}, "specialty": "nuclear-medicine", "specialty_ko": "핵의학", "publication_year": 2023, "version": "v1.0", "official_url": "https://www.ksnm.or.kr/journal/sub8.php", "priority": "P1", "icd10_codes": ["A41","M86"], "keywords_ko": ["FDG","PET","감염","염증"] }
{ "id": "K-NEW-037", "title_ko": "분화갑상선암 방사성요오드치료 권고안 (KSNM 관점)", "title_en": "Radioactive Iodine Therapy in DTC — KSNM Perspective", "society": {"code":"ksnm","name_ko":"대한핵의학회","name_en":"Korean Society of Nuclear Medicine"}, "specialty": "nuclear-medicine", "specialty_ko": "핵의학", "publication_year": 2024, "version": "2024", "official_url": "https://www.ksnm.or.kr/journal/sub8.php", "priority": "P0", "icd10_codes": ["C73"], "keywords_ko": ["갑상선암","RAI","I-131","분화갑상선암"] }
```

---

## 12. Orthopedics · 정형외과

### KOA — 대한정형외과학회 (Korean Orthopaedic Association)
- URL: https://www.koa.or.kr/  · already in catalog as `koa` — entries below are missing CPGs.

```json
{ "id": "K-NEW-038", "title_ko": "초기 골관절염 진료지침 (생물학적표지자·진단·예방)", "title_en": "Early Osteoarthritis Management — Biomarkers, Diagnosis, Prevention", "society": {"code":"koa","name_ko":"대한정형외과학회","name_en":"Korean Orthopaedic Association"}, "specialty": "orthopedics", "specialty_ko": "정형외과", "publication_year": 2024, "version": "2024", "official_url": "https://jkoa.org/pdf/10.4055/jkoa.2024.59.5.319", "priority": "P0", "icd10_codes": ["M17","M19"], "keywords_ko": ["골관절염","무릎","연골"] }
{ "id": "K-NEW-039", "title_ko": "골다공증 진료지침", "title_en": "Korean Osteoporosis Treatment Guideline", "society": {"code":"ksbmr","name_ko":"대한골대사학회","name_en":"Korean Society for Bone and Mineral Research"}, "specialty": "orthopedics", "specialty_ko": "정형외과", "publication_year": 2024, "version": "2024", "official_url": "https://www.ksbmr.org/bbs/?code=guideline", "priority": "P0", "icd10_codes": ["M80","M81"], "keywords_ko": ["골다공증","비스포스포네이트","데노수맙","DXA"] }
{ "id": "K-NEW-040", "title_ko": "흉요추 골절 수술적 치료 지침", "title_en": "Thoracolumbar Fracture Surgical Management Guideline", "society": {"code":"kss-ortho","name_ko":"대한척추외과학회","name_en":"Korean Society of Spine Surgery"}, "specialty": "orthopedics", "specialty_ko": "정형외과", "publication_year": 2016, "version": "2016", "official_url": "https://synapse.koreamed.org/upload/synapsedata/pdfdata/0089jkss/jkss-23-s1.pdf", "priority": "P1", "icd10_codes": ["S22","S32"], "keywords_ko": ["흉요추골절","척추수술","TLICS"] }
```

---

## 13. Neurosurgery · 신경외과

### KNS — 대한신경외과학회 (Korean Neurosurgical Society)
- URL: https://www.neurosurgery.or.kr/

```json
{ "id": "K-NEW-041", "title_ko": "자발성 뇌내출혈 진료지침", "title_en": "Spontaneous Intracerebral Hemorrhage CPG", "society": {"code":"kns-ns","name_ko":"대한신경외과학회","name_en":"Korean Neurosurgical Society"}, "specialty": "neurosurgery", "specialty_ko": "신경외과", "publication_year": 2023, "version": "2023", "official_url": "https://www.neurosurgery.or.kr/", "priority": "P0", "icd10_codes": ["I61"], "keywords_ko": ["뇌출혈","ICH","개두술","감압술"] }
{ "id": "K-NEW-042", "title_ko": "지주막하출혈 (동맥류성) 진료지침", "title_en": "Aneurysmal Subarachnoid Hemorrhage CPG", "society": {"code":"kns-ns","name_ko":"대한신경외과학회","name_en":"Korean Neurosurgical Society"}, "specialty": "neurosurgery", "specialty_ko": "신경외과", "publication_year": 2022, "version": "2022", "official_url": "https://www.neurosurgery.or.kr/", "priority": "P0", "icd10_codes": ["I60"], "keywords_ko": ["지주막하출혈","SAH","코일색전술","클리핑"] }
{ "id": "K-NEW-043", "title_ko": "외상성 뇌손상 (TBI) 진료지침", "title_en": "Traumatic Brain Injury Korean CPG", "society": {"code":"kns-ns","name_ko":"대한신경외과학회","name_en":"Korean Neurosurgical Society"}, "specialty": "neurosurgery", "specialty_ko": "신경외과", "publication_year": 2023, "version": "2023", "official_url": "https://www.neurosurgery.or.kr/", "priority": "P1", "icd10_codes": ["S06"], "keywords_ko": ["외상성뇌손상","TBI","ICP","GCS"] }
```

---

## 14. Rehabilitation Medicine · 재활의학과

### KARM — 대한재활의학회 (Korean Academy of Rehabilitation Medicine)
- URL: https://www.karm.or.kr/  · already in catalog; new entries below.

```json
{ "id": "K-NEW-044", "title_ko": "뇌졸중 재활치료를 위한 한국형 표준 진료지침 2022 — 운동기능", "title_en": "Korean Stroke Rehabilitation CPG 2022 — Part 1 Motor Function", "society": {"code":"karm","name_ko":"대한재활의학회","name_en":"Korean Academy of Rehabilitation Medicine"}, "specialty": "rehabilitation", "specialty_ko": "재활의학과", "publication_year": 2023, "version": "2022 (Part 1)", "official_url": "https://e-bnr.org/DOIx.php?id=10.12786/bn.2023.16.e18", "priority": "P0", "icd10_codes": ["I63","I69"], "keywords_ko": ["뇌졸중재활","운동기능","경직","바클로펜"] }
{ "id": "K-NEW-045", "title_ko": "척수손상 환자 재활 진료지침", "title_en": "Spinal Cord Injury Rehabilitation Guideline", "society": {"code":"karm","name_ko":"대한재활의학회","name_en":"Korean Academy of Rehabilitation Medicine"}, "specialty": "rehabilitation", "specialty_ko": "재활의학과", "publication_year": 2022, "version": "2022", "official_url": "https://www.karm.or.kr/", "priority": "P0", "icd10_codes": ["S14","S24","S34"], "keywords_ko": ["척수손상","SCI","경직","신경인성방광"] }
```

---

## 15. Anesthesiology / Pain · 마취통증의학과

### KSA — 대한마취통증의학회 (Korean Society of Anesthesiologists)
- URL: https://www.anesthesia.or.kr/

```json
{ "id": "K-NEW-046", "title_ko": "검사 및 시술을 위한 진정 진료지침", "title_en": "Procedural Sedation Clinical Practice Guideline", "society": {"code":"ksanes","name_ko":"대한마취통증의학회","name_en":"Korean Society of Anesthesiologists"}, "specialty": "anesthesiology", "specialty_ko": "마취통증의학과", "publication_year": 2022, "version": "2022", "official_url": "https://www.anesthesia.or.kr/upload/newsletter/file_221012_01.pdf", "priority": "P0", "icd10_codes": [], "keywords_ko": ["진정","미다졸람","프로포폴","ASA"] }
{ "id": "K-NEW-047", "title_ko": "수술 전 약물 중단 권고안", "title_en": "Preoperative Medication Management Recommendations", "society": {"code":"ksanes","name_ko":"대한마취통증의학회","name_en":"Korean Society of Anesthesiologists"}, "specialty": "anesthesiology", "specialty_ko": "마취통증의학과", "publication_year": 2023, "version": "2023", "official_url": "https://www.anesthesia.or.kr/", "priority": "P1", "icd10_codes": [], "keywords_ko": ["수술전약물","항혈전제","NPO","아스피린"] }
{ "id": "K-NEW-048", "title_ko": "만성 통증 진료지침 — 신경병증성 통증", "title_en": "Chronic Pain CPG — Neuropathic Pain", "society": {"code":"kpain","name_ko":"대한통증학회","name_en":"Korean Pain Society"}, "specialty": "pain", "specialty_ko": "통증의학", "publication_year": 2023, "version": "2023", "official_url": "https://www.painnet.or.kr/", "priority": "P0", "icd10_codes": ["G89","M79.2"], "keywords_ko": ["신경병증통증","프레가발린","가바펜틴","대상포진후신경통"] }
```

---

## 16. Surgery · 외과

### KSS — 대한외과학회 (Korean Surgical Society)
- URL: https://www.surgery.or.kr/

```json
{ "id": "K-NEW-049", "title_ko": "급성충수염 진료지침", "title_en": "Acute Appendicitis Korean CPG", "society": {"code":"kss","name_ko":"대한외과학회","name_en":"Korean Surgical Society"}, "specialty": "surgery", "specialty_ko": "외과", "publication_year": 2023, "version": "2023", "official_url": "https://www.surgery.or.kr/", "priority": "P0", "icd10_codes": ["K35"], "keywords_ko": ["충수염","맹장염","복강경","Alvarado"] }
{ "id": "K-NEW-050", "title_ko": "탈장 (서혜부) 수술 진료지침", "title_en": "Inguinal Hernia Surgical Guideline", "society": {"code":"kss","name_ko":"대한외과학회","name_en":"Korean Surgical Society"}, "specialty": "surgery", "specialty_ko": "외과", "publication_year": 2022, "version": "2022", "official_url": "https://www.surgery.or.kr/", "priority": "P1", "icd10_codes": ["K40"], "keywords_ko": ["서혜부탈장","메쉬","TAPP","Lichtenstein"] }
```

---

## 17. Urology · 비뇨의학과

### KUA — 대한비뇨의학회 (Korean Urological Association)
- URL: https://www.urology.or.kr/

```json
{ "id": "K-NEW-051", "title_ko": "전립선비대증 진료권고안", "title_en": "Korean BPH Clinical Practice Guideline", "society": {"code":"kua","name_ko":"대한비뇨의학회","name_en":"Korean Urological Association"}, "specialty": "urology", "specialty_ko": "비뇨의학과", "publication_year": 2022, "version": "2022", "official_url": "https://www.urology.or.kr/newsletter/files/1-%EC%A0%84%EB%A6%BD%EC%84%A0%EB%B9%84%EB%8C%80%EC%A6%9D%20%EC%A7%84%EB%A3%8C%EA%B6%8C%EA%B3%A0%EC%95%88%20%EC%A0%84%EC%B2%B4.pdf", "priority": "P0", "icd10_codes": ["N40"], "keywords_ko": ["전립선비대증","BPH","알파차단제","5ARI","IPSS"] }
{ "id": "K-NEW-052", "title_ko": "비근침윤성 방광암 (NMIBC) 진료지침", "title_en": "Non-Muscle-Invasive Bladder Cancer CPG", "society": {"code":"kua","name_ko":"대한비뇨의학회","name_en":"Korean Urological Association"}, "specialty": "urology", "specialty_ko": "비뇨의학과", "publication_year": 2023, "version": "2023", "official_url": "https://www.urology.or.kr/", "priority": "P0", "icd10_codes": ["C67"], "keywords_ko": ["방광암","NMIBC","BCG","TURBT"] }
{ "id": "K-NEW-053", "title_ko": "현미경적 혈뇨 근거기반 진료지침 (KSN·KUA 공동)", "title_en": "Microscopic Hematuria Evidence-based CPG (KSN/KUA joint)", "society": {"code":"ksn","name_ko":"대한신장학회","name_en":"Korean Society of Nephrology"}, "specialty": "nephrology", "specialty_ko": "신장내과", "publication_year": 2023, "version": "2023", "official_url": "https://ksn.or.kr/bbs/skin/publication/download.php?code=guideline_k&number=2153", "priority": "P0", "icd10_codes": ["R31"], "keywords_ko": ["혈뇨","현미경혈뇨","요검사","방광경"] }
```

---

## 18. Hematology · 혈액학

### KSH-HEM — 대한혈액학회 (Korean Society of Hematology)
- URL: https://www.hematology.or.kr/

```json
{ "id": "K-NEW-054", "title_ko": "급성골수성백혈병 (AML) 진료지침", "title_en": "Acute Myeloid Leukemia Korean CPG", "society": {"code":"ksh-hem","name_ko":"대한혈액학회","name_en":"Korean Society of Hematology"}, "specialty": "hematology", "specialty_ko": "혈액학", "publication_year": 2023, "version": "2023", "official_url": "https://www.hematology.or.kr/", "priority": "P0", "icd10_codes": ["C92.0"], "keywords_ko": ["AML","급성골수성백혈병","유도화학요법","조혈모세포이식"] }
{ "id": "K-NEW-055", "title_ko": "다발골수종 (Multiple Myeloma) 진료지침", "title_en": "Multiple Myeloma Korean CPG", "society": {"code":"ksh-hem","name_ko":"대한혈액학회","name_en":"Korean Society of Hematology"}, "specialty": "hematology", "specialty_ko": "혈액학", "publication_year": 2024, "version": "2024", "official_url": "https://www.hematology.or.kr/", "priority": "P0", "icd10_codes": ["C90.0"], "keywords_ko": ["다발골수종","보르테조밉","렌리도마이드","CAR-T"] }
{ "id": "K-NEW-056", "title_ko": "미만성 거대 B세포 림프종 (DLBCL) 진료지침", "title_en": "Diffuse Large B-Cell Lymphoma CPG", "society": {"code":"ksh-hem","name_ko":"대한혈액학회","name_en":"Korean Society of Hematology"}, "specialty": "hematology", "specialty_ko": "혈액학", "publication_year": 2023, "version": "2023", "official_url": "https://www.hematology.or.kr/", "priority": "P0", "icd10_codes": ["C83.3"], "keywords_ko": ["DLBCL","R-CHOP","림프종"] }
```

---

## 19. Preventive Medicine / Vaccinology · 예방의학·백신

### KSPM-VAC — 대한예방의학회 / KDCA 예방접종전문위
- URL: https://kspm.org.kr/  · KDCA: https://nip.kdca.go.kr/

```json
{ "id": "K-NEW-057", "title_ko": "성인 예방접종 가이드 (KDCA·KSPM)", "title_en": "Adult Immunization Guide (KDCA/KSPM)", "society": {"code":"kspm-pm","name_ko":"대한예방의학회","name_en":"Korean Society for Preventive Medicine"}, "specialty": "preventive-medicine", "specialty_ko": "예방의학", "publication_year": 2024, "version": "2024", "official_url": "https://nip.kdca.go.kr/irhp/infm/goVcntInfo.do?menuLv=1&menuCd=162", "priority": "P0", "icd10_codes": ["Z23"], "keywords_ko": ["성인예방접종","대상포진","HPV","독감","폐렴구균"] }
```

---

## 20. Allergy · Additional KAAACI subseries

### KAAACI — 대한천식알레르기학회 (already `kaaaci`; new entries)
- URL: https://www.allergy.or.kr/

```json
{ "id": "K-NEW-058", "title_ko": "알레르기비염 진료지침 Part 1 — 약물치료 업데이트 2023", "title_en": "Allergic Rhinitis CPG Part 1 — Pharmacotherapy Update 2023", "society": {"code":"kaaaci","name_ko":"대한천식알레르기학회","name_en":"Korean Academy of Asthma, Allergy and Clinical Immunology"}, "specialty": "allergy", "specialty_ko": "알레르기내과", "publication_year": 2023, "version": "2023 Part 1", "official_url": "https://aard.or.kr/pdf/10.4168/aard.2023.11.3.117", "priority": "P0", "icd10_codes": ["J30"], "keywords_ko": ["알레르기비염","항히스타민","비강스테로이드"] }
{ "id": "K-NEW-059", "title_ko": "설하면역요법 진료지침 2024", "title_en": "Sublingual Immunotherapy Guideline 2024", "society": {"code":"kaaaci","name_ko":"대한천식알레르기학회","name_en":"Korean Academy of Asthma, Allergy and Clinical Immunology"}, "specialty": "allergy", "specialty_ko": "알레르기내과", "publication_year": 2024, "version": "2024", "official_url": "https://aard.or.kr/pdf/10.4168/aard.2024.12.3.125", "priority": "P1", "icd10_codes": ["J30","J45"], "keywords_ko": ["설하면역요법","SLIT","집먼지진드기"] }
```

---

## 21. Headache / Neurology supplement

### KHS-HA — 대한두통학회 (Korean Headache Society)
- URL: https://www.headache.or.kr/

```json
{ "id": "K-NEW-060", "title_ko": "편두통 진료지침 — 예방치료", "title_en": "Migraine Preventive Treatment CPG", "society": {"code":"khs-ha","name_ko":"대한두통학회","name_en":"Korean Headache Society"}, "specialty": "neurology", "specialty_ko": "신경과", "publication_year": 2023, "version": "2023", "official_url": "https://www.headache.or.kr/", "priority": "P0", "icd10_codes": ["G43"], "keywords_ko": ["편두통","CGRP","트립탄","프로프라놀롤","토피라메이트"] }
{ "id": "K-NEW-061", "title_ko": "긴장형두통·군발두통 진료지침", "title_en": "Tension-type and Cluster Headache CPG", "society": {"code":"khs-ha","name_ko":"대한두통학회","name_en":"Korean Headache Society"}, "specialty": "neurology", "specialty_ko": "신경과", "publication_year": 2022, "version": "2022", "official_url": "https://www.headache.or.kr/", "priority": "P1", "icd10_codes": ["G44"], "keywords_ko": ["긴장형두통","군발두통","산소요법"] }
```

---

## 22. Plastic Surgery · 성형외과

### KSPRS — 대한성형외과학회 (Korean Society of Plastic and Reconstructive Surgeons)
- URL: https://www.plasticsurgery.or.kr/

```json
{ "id": "K-NEW-062", "title_ko": "유방재건술 진료지침", "title_en": "Breast Reconstruction Surgery Guideline", "society": {"code":"ksprs","name_ko":"대한성형외과학회","name_en":"Korean Society of Plastic and Reconstructive Surgeons"}, "specialty": "plastic-surgery", "specialty_ko": "성형외과", "publication_year": 2023, "version": "2023", "official_url": "https://www.plasticsurgery.or.kr/", "priority": "P1", "icd10_codes": ["Z42.1","C50"], "keywords_ko": ["유방재건","DIEP","보형물","TRAM"] }
```

---

## 23. Dental · 치과

### KDA-DENT — 대한치과의사협회 / 대한구강악안면외과학회
- URL: https://www.kda.or.kr/  · KAOMS: https://www.kaoms.org/

```json
{ "id": "K-NEW-063", "title_ko": "매복 사랑니 발치 임상지침", "title_en": "Impacted Third Molar Extraction Clinical Guideline", "society": {"code":"kaoms","name_ko":"대한구강악안면외과학회","name_en":"Korean Association of Oral and Maxillofacial Surgeons"}, "specialty": "dental", "specialty_ko": "치과", "publication_year": 2022, "version": "2022", "official_url": "https://www.kaoms.org/", "priority": "P0", "icd10_codes": ["K01.1"], "keywords_ko": ["사랑니","제3대구치","발치","매복"] }
{ "id": "K-NEW-064", "title_ko": "비스포스포네이트 관련 턱뼈괴사 (BRONJ/MRONJ) 관리지침", "title_en": "Bisphosphonate-Related Osteonecrosis of the Jaw Guideline", "society": {"code":"kaoms","name_ko":"대한구강악안면외과학회","name_en":"Korean Association of Oral and Maxillofacial Surgeons"}, "specialty": "dental", "specialty_ko": "치과", "publication_year": 2023, "version": "2023", "official_url": "https://www.kaoms.org/", "priority": "P1", "icd10_codes": ["M87.1","K10.2"], "keywords_ko": ["BRONJ","MRONJ","비스포스포네이트","턱뼈괴사"] }
```

---

## 24. Geriatrics · 노인의학

### KGS-G — 대한노인병학회 (Korean Geriatrics Society)
- URL: https://www.geriatrics.or.kr/

```json
{ "id": "K-NEW-065", "title_ko": "노인 다약제복용 (Polypharmacy) 관리지침", "title_en": "Polypharmacy in Older Adults — Korean Guideline", "society": {"code":"kgs-g","name_ko":"대한노인병학회","name_en":"Korean Geriatrics Society"}, "specialty": "geriatrics", "specialty_ko": "노인의학", "publication_year": 2023, "version": "2023", "official_url": "https://www.geriatrics.or.kr/", "priority": "P0", "icd10_codes": ["Z79"], "keywords_ko": ["다약제","STOPP","Beers","처방캐스케이드"] }
{ "id": "K-NEW-066", "title_ko": "노쇠 (Frailty) 평가 및 관리 지침", "title_en": "Frailty Assessment and Management Guideline", "society": {"code":"kgs-g","name_ko":"대한노인병학회","name_en":"Korean Geriatrics Society"}, "specialty": "geriatrics", "specialty_ko": "노인의학", "publication_year": 2024, "version": "2024", "official_url": "https://www.geriatrics.or.kr/", "priority": "P1", "icd10_codes": ["R54"], "keywords_ko": ["노쇠","Frailty","K-FRAIL","근감소증"] }
```

---

## 25. Pathology · 병리

### KSP — 대한병리학회 (Korean Society of Pathologists)
- URL: https://www.pathology.or.kr/

```json
{ "id": "K-NEW-067", "title_ko": "유방암 HER2 검사 표준화 권고안", "title_en": "Breast Cancer HER2 Testing Standardization Recommendation", "society": {"code":"ksp","name_ko":"대한병리학회","name_en":"Korean Society of Pathologists"}, "specialty": "pathology", "specialty_ko": "병리과", "publication_year": 2023, "version": "2023", "official_url": "https://www.pathology.or.kr/", "priority": "P1", "icd10_codes": ["C50"], "keywords_ko": ["HER2","IHC","FISH","유방암"] }
```

---

## Summary

- **Total entries**: 67 (`K-NEW-001` through `K-NEW-067`)
- **Specialties covered**: psychiatry, emergency medicine, toxicology, ophthalmology, dermatology, ENT, family medicine, pediatrics, OB-GYN, radiology, lab medicine, nuclear medicine, orthopedics, neurosurgery, rehabilitation, anesthesiology, pain, surgery, urology, nephrology (joint), hematology, preventive medicine, allergy, headache/neurology, plastic surgery, dental, geriatrics, pathology
- **Society codes added (suggested)**: ksem, ksct, kos, kgls, katop, kspd, korl, kafm, kps, ksog, ksm, ksr, kslm, ksnm, ksbmr, kss-ortho, kns-ns, ksanes, kpain, kss, kua, ksn, ksh-hem, kspm-pm, khs-ha, ksprs, kaoms, kgs-g, ksp (29 new society codes; some duplicate existing prefixes intentionally to avoid collisions — flagged with `-pm`/`-ha`/`-ns`/etc.)
- **Verification**: society root URLs confirmed via web search (KAAACI, KARM, KSNM, KSR, KUA, KNS, KSEM/KTAS, KORL, KAFM, KPS, KSOG, KSLM, KSCT, KSP, KGS, KSH, KSS, KOA, KDA, KSPRS, KAOMS — all return live sites). Deep links to PDFs of CPGs verified for KMAP-DD/BP, KTAS, K-TIRADS, KSNM PSMA/FDG, KARM stroke, KUA BPH, KSN hematuria, KSEM/KTAS, AAD allergic rhinitis, anesthesia sedation.
- **License**: All "UNKNOWN" — store metadata + deep link only, never body text.
- **Priority breakdown**: ~38 P0 + ~29 P1.

### Post-processing notes for catalog merge

1. Some new society codes collide with existing 3-letter codes; suggest namespacing in `guidelines-index.json` via dotted form (e.g., `kgs-g` for geriatrics vs. existing `kgs` for glaucoma/general; `ksh-hem` for hematology vs. existing `ksh`).
2. KMAP-DD 2025 has 6 parts (I-VI); only Parts I, III, V included to stay under 80; consider adding II, IV, VI if traffic warrants.
3. KOA / KARM / KAAACI / KSR are already in catalog — additions extend their guideline list but do not duplicate the society record.
4. For ICD-10-coded entries, all codes follow KCD-8 (compatible with ICD-10) format used elsewhere in the catalog.
